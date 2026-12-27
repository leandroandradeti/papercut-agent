export type NotificationMessage = {
  id: string;
  subject: string;
  body: string;
  receivedAt: Date;
};

export const NOTIFICATION_PROVIDER = 'NOTIFICATION_PROVIDER';

export abstract class NotificationProvider {
  abstract getNewMessages(): Promise<NotificationMessage[]>;
  abstract getMessage(id: string): Promise<NotificationMessage>;
}
