export type MailMessage = {
  id: string;
  subject: string;
  body: string;
  receivedAt: Date;
};

export const MAIL_PROVIDER = 'MAIL_PROVIDER';

export abstract class MailProvider {
  abstract getNewMessages(): Promise<MailMessage[]>;
  abstract getMessage(id: string): Promise<MailMessage>;
}
