import { Controller, Get, Redirect, ServiceUnavailableException } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './database/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @Redirect('/api/monitor')
  getHello(): void {
    this.appService.getHello();
  }

  @Get('health')
  async getHealth(): Promise<{
    status: string;
    service: string;
    database: string;
    thresholds: { empty: number; low: number };
  }> {
    const empty = Number(process.env.SUPPLY_EMPTY_THRESHOLD ?? 0);
    const low = Number(process.env.SUPPLY_LOW_THRESHOLD ?? 20);
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({
        status: 'degraded',
        service: 'PaperCut Agent API',
        database: 'disconnected',
        thresholds: { empty, low },
      });
    }
    return {
      status: 'ok',
      service: 'PaperCut Agent API',
      database: 'connected',
      thresholds: { empty, low },
    };
  }
}
