import { MailMessage, MailProvider } from './mail-provider.interface';
export declare class GraphMailProvider extends MailProvider {
    private readonly logger;
    getNewMessages(): Promise<MailMessage[]>;
    getMessage(id: string): Promise<MailMessage>;
    private hasGraphConfiguration;
    private getAccessToken;
    private graphFetch;
    private normalizeBody;
    private stripHtml;
    private fallbackToLocalMessages;
}
