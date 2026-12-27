import { Module } from '@nestjs/common';
import { PrismaModule } from '../database/prisma.module';
import { NotificationProviderModule } from '../notification-provider/notification-provider.module';
import { MonitoringModule } from '../monitoring/monitoring.module';
import { NotificationIngestionService } from './notification-ingestion.service';

@Module({
  imports: [PrismaModule, NotificationProviderModule, MonitoringModule],
  providers: [NotificationIngestionService],
  exports: [NotificationIngestionService],
})
export class NotificationIngestionModule {}
