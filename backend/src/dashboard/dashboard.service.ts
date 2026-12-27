import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DashboardService {
  private readonly emptyThreshold = Number(
    process.env.SUPPLY_EMPTY_THRESHOLD ?? 0,
  );

  constructor(private readonly prisma: PrismaService) {}

  async getDashboardSummary() {
    const [assets, emptySupplies, lowSupplies, pendingRequests] =
      await Promise.all([
        this.prisma.fieldAsset.count(),
        this.prisma.supplyLevel.count({
          where: { currentPercentage: { lte: this.emptyThreshold } },
        }),
        this.prisma.supplyLevel.count({
          where: {
            currentPercentage: { gt: this.emptyThreshold, lte: 20 },
          },
        }),
        this.prisma.restockRequest.count({ where: { status: 'PENDING' } }),
      ]);

    return { assets, emptySupplies, lowSupplies, pendingRequests };
  }

  async getAssets(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.fieldAsset.findMany({
        skip,
        take: limit,
        orderBy: { label: 'asc' },
      }),
      this.prisma.fieldAsset.count(),
    ]);
    return { items, total, page, limit };
  }

  async getAssetById(id: string) {
    return this.prisma.fieldAsset.findUnique({
      where: { id },
      include: { supplies: true },
    });
  }

  async getSupplies(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.supplyLevel.findMany({
        skip,
        take: limit,
        include: { asset: true },
        orderBy: { currentPercentage: 'asc' },
      }),
      this.prisma.supplyLevel.count(),
    ]);
    return { items, total, page, limit };
  }

  async getLowSupplies(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = {
      currentPercentage: { gt: this.emptyThreshold, lte: 20 },
    };
    const [items, total] = await Promise.all([
      this.prisma.supplyLevel.findMany({
        where,
        skip,
        take: limit,
        include: { asset: true },
      }),
      this.prisma.supplyLevel.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async getEmptySupplies(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = { currentPercentage: { lte: this.emptyThreshold } };
    const [items, total] = await Promise.all([
      this.prisma.supplyLevel.findMany({
        where,
        skip,
        take: limit,
        include: { asset: true },
      }),
      this.prisma.supplyLevel.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async getAssetIncidents(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.assetIncident.findMany({
        skip,
        take: limit,
        include: { asset: true },
        orderBy: { detectedAt: 'desc' },
      }),
      this.prisma.assetIncident.count(),
    ]);
    return { items, total, page, limit };
  }

  async getRestockRequests(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.restockRequest.findMany({
        skip,
        take: limit,
        include: {
          supplyLevel: { include: { asset: true } },
          vendor: true,
        },
        orderBy: { requestedAt: 'desc' },
      }),
      this.prisma.restockRequest.count(),
    ]);
    return { items, total, page, limit };
  }

  async getPendingRestockRequests() {
    return this.prisma.restockRequest.findMany({
      where: { status: 'PENDING' },
      include: {
        supplyLevel: { include: { asset: true } },
        vendor: true,
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async getNotifications(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.processedNotification.findMany({
        skip,
        take: limit,
        orderBy: { receivedAt: 'desc' },
      }),
      this.prisma.processedNotification.count(),
    ]);
    return { items, total, page, limit };
  }

  async resolveRequest(id: string) {
    return this.prisma.restockRequest.update({
      where: { id },
      data: { status: 'RESOLVED' },
    });
  }

  async sendRequest(id: string) {
    return this.prisma.restockRequest.update({
      where: { id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }
}
