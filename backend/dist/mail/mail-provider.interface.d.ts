export type MailMessage = {
    id: string;
    subject: string;
    body: string;
    receivedAt: Date;
};
export declare const MAIL_PROVIDER = "MAIL_PROVIDER";
export declare abstract class MailProvider {
    abstract getNewMessages(): Promise<MailMessage[]>;
    abstract getMessage(id: string): Promise<MailMessage>;
}
