import { Module } from '@nestjs/common';
import { PrismaModule } from '../database/prisma.module';
import { MailModule } from '../mail/mail.module';
import { MailProvider } from '../mail/mail-provider.interface';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaperCutService } from './papercut.service';

@Module({
  imports: [PrismaModule, MailModule, NotificationsModule],
  providers: [PaperCutService],
  exports: [PaperCutService],
})
export class PaperCutModule {}
