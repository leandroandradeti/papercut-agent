import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DashboardService {
  private readonly emptyThreshold = Number(
    process.env.SUPPLY_EMPTY_THRESHOLD ?? 0,
  );
  private readonly lowThreshold = Number(process.env.SUPPLY_LOW_THRESHOLD ?? 20);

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
            currentPercentage: { gt: this.emptyThreshold, lte: this.lowThreshold },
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
    const asset = await this.prisma.fieldAsset.findUnique({
      where: { id },
      include: { supplies: true },
    });
    if (!asset) throw new NotFoundException('Ativo não encontrado.');
    return asset;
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
      currentPercentage: { gt: this.emptyThreshold, lte: this.lowThreshold },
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
    const request = await this.prisma.restockRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Pedido de reposição não encontrado.');
    if (request.status === 'RESOLVED') {
      throw new BadRequestException('O pedido já está resolvido.');
    }
    if (request.status === 'CANCELLED') {
      throw new BadRequestException('Pedidos cancelados não podem ser resolvidos.');
    }
    return this.prisma.restockRequest.update({
      where: { id },
      data: { status: 'RESOLVED' },
    });
  }

  async sendRequest(id: string) {
    const request = await this.prisma.restockRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Pedido de reposição não encontrado.');
    if (request.status !== 'PENDING') {
      throw new BadRequestException(
        `O pedido não pode ser marcado como enviado no estado ${request.status}.`,
      );
    }
    return this.prisma.restockRequest.update({
      where: { id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }
}
