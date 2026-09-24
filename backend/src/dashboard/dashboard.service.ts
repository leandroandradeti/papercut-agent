import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DashboardService {
  private readonly emptyThreshold = Number(process.env.TONER_EMPTY_THRESHOLD ?? 0);

  constructor(private readonly prisma: PrismaService) {}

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

  async getPrinterById(id: string) {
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

  async resolveRequest(id: string) {
    return this.prisma.replenishmentRequest.update({
      where: { id },
      data: { status: 'RESOLVED' },
    });
  }

  async sendRequest(id: string) {
    return this.prisma.replenishmentRequest.update({
      where: { id },
      data: {
        status: 'SENT',
        sentAt: new Date(),
      },
    });
  }
}
