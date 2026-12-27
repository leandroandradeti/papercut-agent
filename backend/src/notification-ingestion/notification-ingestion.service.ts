import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import {
  NOTIFICATION_PROVIDER,
  NotificationProvider,
} from '../notification-provider/notification-provider.interface';
import { PrismaService } from '../database/prisma.service';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';
import {
  isFieldNotification,
  parseFieldNotificationContent,
} from './field-notification.parser';

@Injectable()
export class NotificationIngestionService implements OnModuleDestroy {
  private readonly logger = new Logger(NotificationIngestionService.name);
  private readonly emptyThreshold = Number(process.env.SUPPLY_EMPTY_THRESHOLD ?? 0);
  private readonly lowThreshold = Number(process.env.SUPPLY_LOW_THRESHOLD ?? 20);
  private readonly pollingIntervalMs = this.getPollingInterval();
  private pollTimer?: ReturnType<typeof setInterval>;
  private isPolling = false;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(NOTIFICATION_PROVIDER)
    private readonly notificationProvider: NotificationProvider,
    private readonly gateway: MonitoringGateway,
  ) {}

  startPolling(): void {
    if (this.pollTimer) return;

    this.logger.log(
      `Coleta de notificações iniciada; intervalo de ${this.pollingIntervalMs} ms.`,
    );
    void this.pollIncomingNotifications();
    this.pollTimer = setInterval(
      () => void this.pollIncomingNotifications(),
      this.pollingIntervalMs,
    );
  }

  onModuleDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private getPollingInterval(): number {
    const configured = Number(process.env.NOTIFICATION_POLL_INTERVAL_MS ?? 30000);
    return Number.isFinite(configured) && configured >= 10000
      ? configured
      : 30000;
  }

  private async pollIncomingNotifications(): Promise<void> {
    if (this.isPolling) return;

    this.isPolling = true;
    try {
      await this.processIncomingNotifications();
    } catch (error) {
      this.logger.error(
        `Falha na coleta de notificações: ${(error as Error).message}`,
      );
    } finally {
      this.isPolling = false;
    }
  }

  async processIncomingNotifications(): Promise<void> {
    const messages = await this.notificationProvider.getNewMessages();

    for (const message of messages) {
      if (!isFieldNotification(message.subject)) {
        continue;
      }

      const existing = await this.prisma.processedNotification.findUnique({
        where: { externalId: message.id },
      });

      if (existing) {
        this.logger.log(`Notificação duplicada ignorada: ${message.id}`);
        continue;
      }

      await this.prisma.processedNotification.create({
        data: {
          externalId: message.id,
          subject: message.subject,
          receivedAt: message.receivedAt,
          status: 'PROCESSING',
        },
      });

      try {
        const parsed = parseFieldNotificationContent(message.body);
        const alertReadings: Array<{
          assetName: string;
          supplyType: string;
          percentage: number;
          status: 'EMPTY' | 'ATTENTION';
          lastReadAt: string;
        }> = [];

        this.logger.log(
          `Notificação ${message.id} processada: ${parsed.supplyReadings.length} leituras e ${parsed.assetIncidents.length} incidentes encontrados.`,
        );

        for (const incident of parsed.assetIncidents) {
          const asset = await this.prisma.fieldAsset.upsert({
            where: { label: incident.assetName },
            update: { updatedAt: new Date() },
            create: { label: incident.assetName },
          });

          await this.prisma.assetIncident.create({
            data: {
              assetId: asset.id,
              incidentType: incident.incidentType,
              site: incident.site,
              openTasks: incident.openTasks,
              detectedAt: incident.detectedAt,
              sourceNotificationId: message.id,
            },
          });

          this.gateway.emitEvent('ASSET_INCIDENT', {
            assetName: incident.assetName,
            incidentType: incident.incidentType,
            detectedAt: incident.detectedAt,
          });
        }

        for (const reading of parsed.supplyReadings) {
          const lastReadAt = new Date();
          const asset = await this.prisma.fieldAsset.upsert({
            where: { label: reading.assetName },
            update: { updatedAt: new Date() },
            create: { label: reading.assetName },
          });

          const supplyLevel = await this.prisma.supplyLevel.upsert({
            where: {
              assetId_supplyType: {
                assetId: asset.id,
                supplyType: reading.supplyType,
              },
            },
            update: {
              currentPercentage: reading.percentage,
              lastSeenAt: lastReadAt,
              lastNotifiedAt:
                reading.percentage <= this.emptyThreshold ? new Date() : undefined,
              notificationStatus:
                reading.percentage <= this.emptyThreshold
                  ? 'EMPTY'
                  : 'MONITORING',
            },
            create: {
              assetId: asset.id,
              supplyType: reading.supplyType,
              currentPercentage: reading.percentage,
              lastSeenAt: lastReadAt,
              lastNotifiedAt:
                reading.percentage <= this.emptyThreshold ? new Date() : null,
              notificationStatus:
                reading.percentage <= this.emptyThreshold
                  ? 'EMPTY'
                  : 'MONITORING',
            },
          });

          await this.prisma.supplyReading.create({
            data: {
              supplyLevelId: supplyLevel.id,
              percentage: reading.percentage,
              sourceNotificationId: message.id,
              classification: reading.classification ?? 'NEW',
              recordedAt: new Date(),
            },
          });

          if (reading.percentage <= this.emptyThreshold) {
            this.logger.log(
              `Insumo vazio identificado: ${reading.assetName} / ${reading.supplyType} / ${reading.percentage}%`,
            );
            this.gateway.emitEvent('SUPPLY_EMPTY', {
              assetName: reading.assetName,
              supplyType: reading.supplyType,
              percentage: reading.percentage,
            });

            const openRequest = await this.prisma.restockRequest.findFirst({
              where: { supplyLevelId: supplyLevel.id, status: 'PENDING' },
            });

            if (!openRequest) {
              const request = await this.prisma.restockRequest.create({
                data: {
                  supplyLevelId: supplyLevel.id,
                  status: 'PENDING',
                  requestedAt: new Date(),
                },
              });

              this.gateway.emitEvent('RESTOCK_CREATED', {
                id: request.id,
                supplyLevelId: supplyLevel.id,
              });
            }
          } else if (reading.percentage <= this.lowThreshold) {
            alertReadings.push({
              assetName: reading.assetName,
              supplyType: reading.supplyType,
              percentage: reading.percentage,
              status: 'ATTENTION',
              lastReadAt: lastReadAt.toISOString(),
            });
            this.gateway.emitEvent('SUPPLY_LOW', {
              assetName: reading.assetName,
              supplyType: reading.supplyType,
              percentage: reading.percentage,
              lastReadAt: lastReadAt.toISOString(),
            });
          }

          if (reading.percentage <= this.emptyThreshold) {
            alertReadings.push({
              assetName: reading.assetName,
              supplyType: reading.supplyType,
              percentage: reading.percentage,
              status: 'EMPTY',
              lastReadAt: lastReadAt.toISOString(),
            });
          }
        }

        const processedAt = new Date();
        await this.prisma.processedNotification.update({
          where: { externalId: message.id },
          data: { processedAt, status: 'PROCESSED' },
        });

        const lowestSupply =
          alertReadings.sort((a, b) => a.percentage - b.percentage)[0] ?? null;

        if (lowestSupply || parsed.assetIncidents.length) {
          this.gateway.emitEvent('DEMOFIELD_NOTIFICATION', {
            externalId: message.id,
            subject: message.subject,
            receivedAt: message.receivedAt.toISOString(),
            processedAt: processedAt.toISOString(),
            lowestSupply,
            alertReadings,
            assetIncidents: parsed.assetIncidents.map((incident) => ({
              assetName: incident.assetName,
              incidentType: incident.incidentType,
              detectedAt: incident.detectedAt.toISOString(),
            })),
          });
        }
      } catch (error) {
        this.logger.error(
          `Falha ao processar notificação ${message.id}: ${(error as Error).message}`,
        );
        await this.prisma.processedNotification.update({
          where: { externalId: message.id },
          data: {
            processedAt: new Date(),
            status: 'FAILED',
            errorMessage: (error as Error).message,
          },
        });
      }
    }
  }
}
