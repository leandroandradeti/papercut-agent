import { MailMessage, MailProvider } from './mail-provider.interface';
export declare class MockMailProvider implements MailProvider {
    private readonly logger;
    getNewMessages(): Promise<MailMessage[]>;
    getMessage(id: string): Promise<MailMessage>;
}
