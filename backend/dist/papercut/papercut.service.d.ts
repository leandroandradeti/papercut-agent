import { OnModuleDestroy } from '@nestjs/common';
import { MailProvider } from '../mail/mail-provider.interface';
import { PrismaService } from '../database/prisma.service';
import { PaperCutGateway } from '../notifications/notifications.gateway';
export declare class PaperCutService implements OnModuleDestroy {
    private readonly prisma;
    private readonly mailProvider;
    private readonly gateway;
    private readonly logger;
    private readonly emptyThreshold;
    private readonly lowThreshold;
    private readonly pollingIntervalMs;
    private pollTimer?;
    private isPolling;
    constructor(prisma: PrismaService, mailProvider: MailProvider, gateway: PaperCutGateway);
    startPolling(): void;
    onModuleDestroy(): void;
    private getPollingInterval;
    private hasGraphConfiguration;
    private pollIncomingEmails;
    processIncomingEmails(): Promise<void>;
}
