import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { MAIL_PROVIDER, MailProvider } from '../mail/mail-provider.interface';
import { PrismaService } from '../database/prisma.service';
import { PaperCutGateway } from '../notifications/notifications.gateway';
import { isPaperCutNotification, parsePaperCutEmailContent } from './papercut.parser';

@Injectable()
export class PaperCutService implements OnModuleDestroy {
  private readonly logger = new Logger(PaperCutService.name);
  private readonly emptyThreshold = Number(process.env.TONER_EMPTY_THRESHOLD ?? 0);
  private readonly lowThreshold = Number(process.env.TONER_LOW_THRESHOLD ?? 20);
  private readonly pollingIntervalMs = this.getPollingInterval();
  private pollTimer?: ReturnType<typeof setInterval>;
  private isPolling = false;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(MAIL_PROVIDER) private readonly mailProvider: MailProvider,
    private readonly gateway: PaperCutGateway,
  ) {}

  startPolling(): void {
    if (this.pollTimer) return;

    if (!this.hasGraphConfiguration()) {
      this.logger.warn('Coleta automática desativada: configure as credenciais e a caixa do Microsoft Graph.');
      return;
    }

    this.logger.log(`Coleta da caixa PaperCut iniciada; intervalo de ${this.pollingIntervalMs} ms.`);
    void this.pollIncomingEmails();
    this.pollTimer = setInterval(() => void this.pollIncomingEmails(), this.pollingIntervalMs);
  }

  onModuleDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private getPollingInterval(): number {
    const configured = Number(process.env.PAPERCUT_POLL_INTERVAL_MS ?? 30000);
    return Number.isFinite(configured) && configured >= 10000 ? configured : 30000;
  }

  private hasGraphConfiguration(): boolean {
    return Boolean(
      process.env.MICROSOFT_TENANT_ID &&
      process.env.MICROSOFT_CLIENT_ID &&
      process.env.MICROSOFT_CLIENT_SECRET &&
      process.env.MICROSOFT_MAILBOX,
    );
  }

  private async pollIncomingEmails(): Promise<void> {
    if (this.isPolling) return;

    this.isPolling = true;
    try {
      await this.processIncomingEmails();
    } catch (error) {
      this.logger.error(`Falha na coleta automática de e-mails: ${(error as Error).message}`);
    } finally {
      this.isPolling = false;
    }
  }

  async processIncomingEmails(): Promise<void> {
    const messages = await this.mailProvider.getNewMessages();

    for (const message of messages) {
      if (!isPaperCutNotification(message.subject)) {
        continue;
      }

      const existing = await this.prisma.processedEmail.findUnique({
        where: { externalId: message.id },
      });

      if (existing) {
        this.logger.log(`Email duplicado ignorado: ${message.id}`);
        continue;
      }

      await this.prisma.processedEmail.create({
        data: {
          externalId: message.id,
          subject: message.subject,
          receivedAt: message.receivedAt,
          status: 'PROCESSING',
        },
      });

      try {
        const parsed = parsePaperCutEmailContent(message.body);
        const alertReadings: Array<{
          printerName: string;
          tonerColor: string;
          percentage: number;
          status: 'EMPTY' | 'ATTENTION';
          lastReadAt: string;
        }> = [];
        this.logger.log(`Email ${message.id} processado: ${parsed.tonerReadings.length} leituras de toner e ${parsed.printerErrors.length} erros encontrados.`);

        for (const printerError of parsed.printerErrors) {
          const printer = await this.prisma.printer.upsert({
            where: { name: printerError.printerName },
            update: { updatedAt: new Date() },
            create: { name: printerError.printerName },
          });

          await this.prisma.printerError.create({
            data: {
              printerId: printer.id,
              errorType: printerError.errorType,
              location: printerError.location,
              queuedJobs: printerError.queuedJobs,
              detectedAt: printerError.detectedAt,
              sourceEmailId: message.id,
            },
          });

          this.gateway.emitEvent('PRINTER_ERROR', {
            printerName: printerError.printerName,
            errorType: printerError.errorType,
            detectedAt: printerError.detectedAt,
          });
        }

        for (const reading of parsed.tonerReadings) {
          const lastReadAt = new Date();
          const printer = await this.prisma.printer.upsert({
            where: { name: reading.printerName },
            update: { updatedAt: new Date() },
            create: { name: reading.printerName },
          });

          const toner = await this.prisma.toner.upsert({
            where: {
              printerId_color: {
                printerId: printer.id,
                color: reading.tonerColor,
              },
            },
            update: {
              currentPercentage: reading.percentage,
              lastSeenAt: lastReadAt,
              lastNotifiedAt: reading.percentage <= this.emptyThreshold ? new Date() : undefined,
              notificationStatus: reading.percentage <= this.emptyThreshold ? 'EMPTY' : 'MONITORING',
            },
            create: {
              printerId: printer.id,
              color: reading.tonerColor,
              currentPercentage: reading.percentage,
              lastSeenAt: lastReadAt,
              lastNotifiedAt: reading.percentage <= this.emptyThreshold ? new Date() : null,
              notificationStatus: reading.percentage <= this.emptyThreshold ? 'EMPTY' : 'MONITORING',
            },
          });

          await this.prisma.tonerReading.create({
            data: {
              tonerId: toner.id,
              percentage: reading.percentage,
              sourceEmailId: message.id,
              notificationType: reading.notificationType ?? 'NEW',
              recordedAt: new Date(),
            },
          });

          if (reading.percentage <= this.emptyThreshold) {
            this.logger.log(`Toner esgotado identificado: ${reading.printerName} / ${reading.tonerColor} / ${reading.percentage}%`);
            this.gateway.emitEvent('TONER_EMPTY', {
              printerName: reading.printerName,
              tonerColor: reading.tonerColor,
              percentage: reading.percentage,
            });

            const openRequest = await this.prisma.replenishmentRequest.findFirst({
              where: { tonerId: toner.id, status: 'PENDING' },
            });

            if (!openRequest) {
              const request = await this.prisma.replenishmentRequest.create({
                data: {
                  tonerId: toner.id,
                  status: 'PENDING',
                  requestedAt: new Date(),
                },
              });

              this.gateway.emitEvent('REPLENISHMENT_CREATED', { id: request.id, tonerId: toner.id });
            }
          } else if (reading.percentage <= this.lowThreshold) {
            alertReadings.push({
              printerName: reading.printerName,
              tonerColor: reading.tonerColor,
              percentage: reading.percentage,
              status: 'ATTENTION',
              lastReadAt: lastReadAt.toISOString(),
            });
            this.gateway.emitEvent('TONER_LOW', {
              printerName: reading.printerName,
              tonerColor: reading.tonerColor,
              percentage: reading.percentage,
              lastReadAt: lastReadAt.toISOString(),
            });
          }

          if (reading.percentage <= this.emptyThreshold) {
            alertReadings.push({
              printerName: reading.printerName,
              tonerColor: reading.tonerColor,
              percentage: reading.percentage,
              status: 'EMPTY',
              lastReadAt: lastReadAt.toISOString(),
            });
          }
        }

        const processedAt = new Date();
        await this.prisma.processedEmail.update({
          where: { externalId: message.id },
          data: { processedAt, status: 'PROCESSED' },
        });

        const lowestToner = alertReadings.sort((a, b) => a.percentage - b.percentage)[0] ?? null;
        if (lowestToner || parsed.printerErrors.length) {
          this.gateway.emitEvent('PAPERCUT_NOTIFICATION', {
            externalId: message.id,
            subject: message.subject,
            receivedAt: message.receivedAt.toISOString(),
            processedAt: processedAt.toISOString(),
            lowestToner,
            alertReadings,
            printerErrors: parsed.printerErrors.map((error) => ({
              printerName: error.printerName,
              errorType: error.errorType,
              detectedAt: error.detectedAt.toISOString(),
            })),
          });
        }
      } catch (error) {
        this.logger.error(`Falha ao processar email ${message.id}: ${(error as Error).message}`);
        await this.prisma.processedEmail.update({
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
