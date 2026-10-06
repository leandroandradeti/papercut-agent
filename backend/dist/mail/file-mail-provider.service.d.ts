import { MailMessage, MailProvider } from './mail-provider.interface';
export declare const FILE_MAIL_PROVIDER = "FILE_MAIL_PROVIDER";
export declare class FileMailProvider extends MailProvider {
    private readonly logger;
    getNewMessages(): Promise<MailMessage[]>;
    getMessage(id: string): Promise<MailMessage>;
    private extractSubject;
    private normalizeBody;
}
