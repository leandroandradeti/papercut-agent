import { PrismaService } from '../database/prisma.service';
export declare class DashboardService {
    private readonly prisma;
    private readonly emptyThreshold;
    constructor(prisma: PrismaService);
    getDashboardSummary(): Promise<{
        printers: number;
        emptyToners: number;
        lowToners: number;
        pendingRequests: number;
    }>;
    getPrinters(page?: number, limit?: number): Promise<{
        items: {
            id: string;
            name: string;
            hostname: string | null;
            location: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
        total: number;
        page: number;
        limit: number;
    }>;
    getPrinterById(id: string): Promise<({
        toners: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            printerId: string;
            color: string;
            currentPercentage: number;
            lastSeenAt: Date;
            lastNotifiedAt: Date | null;
            notificationStatus: import(".prisma/client").$Enums.TonerStatus;
        }[];
    } & {
        id: string;
        name: string;
        hostname: string | null;
        location: string | null;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    getToners(page?: number, limit?: number): Promise<{
        items: ({
            printer: {
                id: string;
                name: string;
                hostname: string | null;
                location: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            printerId: string;
            color: string;
            currentPercentage: number;
            lastSeenAt: Date;
            lastNotifiedAt: Date | null;
            notificationStatus: import(".prisma/client").$Enums.TonerStatus;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    getLowToners(page?: number, limit?: number): Promise<{
        items: ({
            printer: {
                id: string;
                name: string;
                hostname: string | null;
                location: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            printerId: string;
            color: string;
            currentPercentage: number;
            lastSeenAt: Date;
            lastNotifiedAt: Date | null;
            notificationStatus: import(".prisma/client").$Enums.TonerStatus;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    getEmptyToners(page?: number, limit?: number): Promise<{
        items: ({
            printer: {
                id: string;
                name: string;
                hostname: string | null;
                location: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            printerId: string;
            color: string;
            currentPercentage: number;
            lastSeenAt: Date;
            lastNotifiedAt: Date | null;
            notificationStatus: import(".prisma/client").$Enums.TonerStatus;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    getPrinterErrors(page?: number, limit?: number): Promise<{
        items: ({
            printer: {
                id: string;
                name: string;
                hostname: string | null;
                location: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            location: string | null;
            createdAt: Date;
            printerId: string;
            errorType: string;
            queuedJobs: number | null;
            detectedAt: Date;
            sourceEmailId: string | null;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    getReplenishmentRequests(page?: number, limit?: number): Promise<{
        items: ({
            toner: {
                printer: {
                    id: string;
                    name: string;
                    hostname: string | null;
                    location: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                printerId: string;
                color: string;
                currentPercentage: number;
                lastSeenAt: Date;
                lastNotifiedAt: Date | null;
                notificationStatus: import(".prisma/client").$Enums.TonerStatus;
            };
            supplier: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                email: string;
                active: boolean;
            } | null;
        } & {
            status: import(".prisma/client").$Enums.ReplenishmentStatus;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tonerId: string;
            requestedAt: Date;
            sentAt: Date | null;
            supplierId: string | null;
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    getPendingReplenishmentRequests(): Promise<({
        toner: {
            printer: {
                id: string;
                name: string;
                hostname: string | null;
                location: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            printerId: string;
            color: string;
            currentPercentage: number;
            lastSeenAt: Date;
            lastNotifiedAt: Date | null;
            notificationStatus: import(".prisma/client").$Enums.TonerStatus;
        };
        supplier: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            active: boolean;
        } | null;
    } & {
        status: import(".prisma/client").$Enums.ReplenishmentStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tonerId: string;
        requestedAt: Date;
        sentAt: Date | null;
        supplierId: string | null;
    })[]>;
    getEmails(page?: number, limit?: number): Promise<{
        items: {
            status: import(".prisma/client").$Enums.ProcessedEmailStatus;
            id: string;
            createdAt: Date;
            externalId: string;
            subject: string;
            receivedAt: Date;
            processedAt: Date | null;
            errorMessage: string | null;
        }[];
        total: number;
        page: number;
        limit: number;
    }>;
    resolveRequest(id: string): Promise<{
        status: import(".prisma/client").$Enums.ReplenishmentStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tonerId: string;
        requestedAt: Date;
        sentAt: Date | null;
        supplierId: string | null;
    }>;
    sendRequest(id: string): Promise<{
        status: import(".prisma/client").$Enums.ReplenishmentStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tonerId: string;
        requestedAt: Date;
        sentAt: Date | null;
        supplierId: string | null;
    }>;
}
