import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './database/prisma.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { MailModule } from './mail/mail.module';
import { PaperCutModule } from './papercut/papercut.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MonitorController } from './monitor.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.example'],
    }),
    PrismaModule,
    MailModule,
    PaperCutModule,
    DashboardModule,
    NotificationsModule,
  ],
  controllers: [AppController, MonitorController],
  providers: [AppService],
})
export class AppModule {}
