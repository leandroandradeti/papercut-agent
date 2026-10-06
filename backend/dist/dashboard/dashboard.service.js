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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    emptyThreshold = Number(process.env.TONER_EMPTY_THRESHOLD ?? 0);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardSummary() {
        const [printers, emptyToners, lowToners, pendingRequests] = await Promise.all([
            this.prisma.printer.count(),
            this.prisma.toner.count({ where: { currentPercentage: { lte: this.emptyThreshold } } }),
            this.prisma.toner.count({ where: { currentPercentage: { gt: this.emptyThreshold, lte: 20 } } }),
            this.prisma.replenishmentRequest.count({ where: { status: 'PENDING' } }),
        ]);
        return {
            printers,
            emptyToners,
            lowToners,
            pendingRequests,
        };
    }
    async getPrinters(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.printer.findMany({ skip, take: limit, orderBy: { name: 'asc' } }),
            this.prisma.printer.count(),
        ]);
        return { items, total, page, limit };
    }
    async getPrinterById(id) {
        return this.prisma.printer.findUnique({
            where: { id },
            include: { toners: true },
        });
    }
    async getToners(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.toner.findMany({
                skip,
                take: limit,
                include: { printer: true },
                orderBy: { currentPercentage: 'asc' },
            }),
            this.prisma.toner.count(),
        ]);
        return { items, total, page, limit };
    }
    async getLowToners(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.toner.findMany({
                where: { currentPercentage: { gt: this.emptyThreshold, lte: 20 } },
                skip,
                take: limit,
                include: { printer: true },
            }),
            this.prisma.toner.count({ where: { currentPercentage: { gt: this.emptyThreshold, lte: 20 } } }),
        ]);
        return { items, total, page, limit };
    }
    async getEmptyToners(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.toner.findMany({
                where: { currentPercentage: { lte: this.emptyThreshold } },
                skip,
                take: limit,
                include: { printer: true },
            }),
            this.prisma.toner.count({ where: { currentPercentage: { lte: this.emptyThreshold } } }),
        ]);
        return { items, total, page, limit };
    }
    async getPrinterErrors(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.printerError.findMany({
                skip,
                take: limit,
                include: { printer: true },
                orderBy: { detectedAt: 'desc' },
            }),
            this.prisma.printerError.count(),
        ]);
        return { items, total, page, limit };
    }
    async getReplenishmentRequests(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.replenishmentRequest.findMany({
                skip,
                take: limit,
                include: { toner: { include: { printer: true } }, supplier: true },
                orderBy: { requestedAt: 'desc' },
            }),
            this.prisma.replenishmentRequest.count(),
        ]);
        return { items, total, page, limit };
    }
    async getPendingReplenishmentRequests() {
        return this.prisma.replenishmentRequest.findMany({
            where: { status: 'PENDING' },
            include: { toner: { include: { printer: true } }, supplier: true },
            orderBy: { requestedAt: 'desc' },
        });
    }
    async getEmails(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            this.prisma.processedEmail.findMany({ skip, take: limit, orderBy: { receivedAt: 'desc' } }),
            this.prisma.processedEmail.count(),
        ]);
        return { items, total, page, limit };
    }
    async resolveRequest(id) {
        return this.prisma.replenishmentRequest.update({
            where: { id },
            data: { status: 'RESOLVED' },
        });
    }
    async sendRequest(id) {
        return this.prisma.replenishmentRequest.update({
            where: { id },
            data: {
                status: 'SENT',
                sentAt: new Date(),
            },
        });
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map