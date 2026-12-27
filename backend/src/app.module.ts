import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './database/prisma.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationProviderModule } from './notification-provider/notification-provider.module';
import { NotificationIngestionModule } from './notification-ingestion/notification-ingestion.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { MonitorController } from './monitor.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env.example'],
    }),
    PrismaModule,
    NotificationProviderModule,
    NotificationIngestionModule,
    DashboardModule,
    MonitoringModule,
  ],
  controllers: [AppController, MonitorController],
  providers: [AppService],
})
export class AppModule {}
