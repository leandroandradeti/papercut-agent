import { Module } from '@nestjs/common';
import { LocalNotificationProvider } from './local-notification-provider.service';
import { ExternalNotificationProvider } from './external-notification-provider.service';
import { FixtureNotificationProvider } from './fixture-notification-provider.service';
import {
  NOTIFICATION_PROVIDER,
  NotificationProvider,
} from './notification-provider.interface';

@Module({
  providers: [
    LocalNotificationProvider,
    FixtureNotificationProvider,
    ExternalNotificationProvider,
    {
      provide: NOTIFICATION_PROVIDER,
      useFactory: (
        localProvider: NotificationProvider,
        fixtureProvider: NotificationProvider,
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
        if (mode === 'fixture') {
          return fixtureProvider;
        }
        return localProvider;
      },
      inject: [
        LocalNotificationProvider,
        FixtureNotificationProvider,
        ExternalNotificationProvider,
      ],
    },
  ],
  exports: [
    NOTIFICATION_PROVIDER,
    LocalNotificationProvider,
    FixtureNotificationProvider,
    ExternalNotificationProvider,
  ],
})
export class NotificationProviderModule {}
