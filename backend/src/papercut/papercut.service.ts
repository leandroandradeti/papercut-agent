import { Inject, Injectable, Logger } from '@nestjs/common';
import { MAIL_PROVIDER, MailProvider } from '../mail/mail-provider.interface';
import { PrismaService } from '../database/prisma.service';
import { PaperCutGateway } from '../notifications/notifications.gateway';
import { isPaperCutNotification, parsePaperCutEmailContent } from './papercut.parser';

@Injectable()
export class PaperCutService {
  private readonly logger = new Logger(PaperCutService.name);
  private readonly emptyThreshold = Number(process.env.TONER_EMPTY_THRESHOLD ?? 0);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(MAIL_PROVIDER) private readonly mailProvider: MailProvider,
    private readonly gateway: PaperCutGateway,
  ) {}

  async processIncomingEmails(): Promise<void> {
    const messages = await this.mailProvider.getNewMessages();

    for (const message of messages) {
      if (!isPaperCutNotification(message.subject)) {
        this.logger.warn(`Email ignorado: assunto incompatível (${message.subject})`);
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
              lastSeenAt: new Date(),
              lastNotifiedAt: reading.percentage <= this.emptyThreshold ? new Date() : undefined,
              notificationStatus: reading.percentage <= this.emptyThreshold ? 'EMPTY' : 'MONITORING',
            },
            create: {
              printerId: printer.id,
              color: reading.tonerColor,
              currentPercentage: reading.percentage,
              lastSeenAt: new Date(),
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
          } else {
            this.gateway.emitEvent('TONER_LOW', {
              printerName: reading.printerName,
              tonerColor: reading.tonerColor,
              percentage: reading.percentage,
            });
          }
        }

        await this.prisma.processedEmail.update({
          where: { externalId: message.id },
          data: { processedAt: new Date(), status: 'PROCESSED' },
        });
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
