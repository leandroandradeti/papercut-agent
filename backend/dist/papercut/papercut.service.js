"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PaperCutService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaperCutService = void 0;
const common_1 = require("@nestjs/common");
const mail_provider_interface_1 = require("../mail/mail-provider.interface");
const prisma_service_1 = require("../database/prisma.service");
const notifications_gateway_1 = require("../notifications/notifications.gateway");
const papercut_parser_1 = require("./papercut.parser");
let PaperCutService = PaperCutService_1 = class PaperCutService {
    prisma;
    mailProvider;
    gateway;
    logger = new common_1.Logger(PaperCutService_1.name);
    emptyThreshold = Number(process.env.TONER_EMPTY_THRESHOLD ?? 0);
    lowThreshold = Number(process.env.TONER_LOW_THRESHOLD ?? 20);
    pollingIntervalMs = this.getPollingInterval();
    pollTimer;
    isPolling = false;
    constructor(prisma, mailProvider, gateway) {
        this.prisma = prisma;
        this.mailProvider = mailProvider;
        this.gateway = gateway;
    }
    startPolling() {
        if (this.pollTimer)
            return;
        if (!this.hasGraphConfiguration()) {
            this.logger.warn('Coleta automática desativada: configure as credenciais e a caixa do Microsoft Graph.');
            return;
        }
        this.logger.log(`Coleta da caixa PaperCut iniciada; intervalo de ${this.pollingIntervalMs} ms.`);
        void this.pollIncomingEmails();
        this.pollTimer = setInterval(() => void this.pollIncomingEmails(), this.pollingIntervalMs);
    }
    onModuleDestroy() {
        if (this.pollTimer)
            clearInterval(this.pollTimer);
    }
    getPollingInterval() {
        const configured = Number(process.env.PAPERCUT_POLL_INTERVAL_MS ?? 30000);
        return Number.isFinite(configured) && configured >= 10000 ? configured : 30000;
    }
    hasGraphConfiguration() {
        return Boolean(process.env.MICROSOFT_TENANT_ID &&
            process.env.MICROSOFT_CLIENT_ID &&
            process.env.MICROSOFT_CLIENT_SECRET &&
            process.env.MICROSOFT_MAILBOX);
    }
    async pollIncomingEmails() {
        if (this.isPolling)
            return;
        this.isPolling = true;
        try {
            await this.processIncomingEmails();
        }
        catch (error) {
            this.logger.error(`Falha na coleta automática de e-mails: ${error.message}`);
        }
        finally {
            this.isPolling = false;
        }
    }
    async processIncomingEmails() {
        const messages = await this.mailProvider.getNewMessages();
        for (const message of messages) {
            if (!(0, papercut_parser_1.isPaperCutNotification)(message.subject)) {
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
                const parsed = (0, papercut_parser_1.parsePaperCutEmailContent)(message.body);
                const alertReadings = [];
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
                    }
                    else if (reading.percentage <= this.lowThreshold) {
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
            }
            catch (error) {
                this.logger.error(`Falha ao processar email ${message.id}: ${error.message}`);
                await this.prisma.processedEmail.update({
                    where: { externalId: message.id },
                    data: {
                        processedAt: new Date(),
                        status: 'FAILED',
                        errorMessage: error.message,
                    },
                });
            }
        }
    }
};
exports.PaperCutService = PaperCutService;
exports.PaperCutService = PaperCutService = PaperCutService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(mail_provider_interface_1.MAIL_PROVIDER)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mail_provider_interface_1.MailProvider,
        notifications_gateway_1.PaperCutGateway])
], PaperCutService);
//# sourceMappingURL=papercut.service.js.map