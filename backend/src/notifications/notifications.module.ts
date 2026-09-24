import { Module } from '@nestjs/common';
import { PaperCutGateway } from './notifications.gateway';

@Module({
  providers: [PaperCutGateway],
  exports: [PaperCutGateway],
})
export class NotificationsModule {}
