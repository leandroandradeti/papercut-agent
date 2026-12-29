import { Module } from '@nestjs/common';
import { LocalNotificationProvider } from './local-notification-provider.service';
import { ExternalNotificationProvider } from './external-notification-provider.service';
import { LocalFileNotificationProvider } from './local-file-notification-provider.service';
import {
  NOTIFICATION_PROVIDER,
  NotificationProvider,
} from './notification-provider.interface';

@Module({
  providers: [
    LocalNotificationProvider,
    LocalFileNotificationProvider,
    ExternalNotificationProvider,
    {
      provide: NOTIFICATION_PROVIDER,
      useFactory: (
        localProvider: NotificationProvider,
        localFileProvider: NotificationProvider,
        externalProvider: NotificationProvider,
      ): NotificationProvider => {
        const mode = process.env.NOTIFICATION_PROVIDER?.toLowerCase();
        const externalConfigured =
          process.env.ENABLE_EXTERNAL_PROVIDER === 'true' &&
          Boolean(process.env.EXTERNAL_TENANT_ID) &&
          Boolean(process.env.EXTERNAL_CLIENT_ID) &&
          Boolean(process.env.EXTERNAL_CLIENT_SECRET) &&
          Boolean(process.env.EXTERNAL_MAILBOX);
        if (
          mode === 'external' &&
          externalConfigured
        ) {
          return externalProvider;
        }
        if (mode === 'fixture' || mode === 'local-file') {
          return localFileProvider;
        }
        return localProvider;
      },
      inject: [
        LocalNotificationProvider,
        LocalFileNotificationProvider,
        ExternalNotificationProvider,
      ],
    },
  ],
  exports: [
    NOTIFICATION_PROVIDER,
    LocalNotificationProvider,
    LocalFileNotificationProvider,
    ExternalNotificationProvider,
  ],
})
export class NotificationProviderModule {}
