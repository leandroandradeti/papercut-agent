import { Injectable, Logger } from '@nestjs/common';
import { ClientSecretCredential } from '@azure/identity';
import {
  NotificationMessage,
  NotificationProvider,
} from './notification-provider.interface';

@Injectable()
export class ExternalNotificationProvider extends NotificationProvider {
  private readonly logger = new Logger(ExternalNotificationProvider.name);

  async getNewMessages(): Promise<NotificationMessage[]> {
    this.ensureExternalProviderEnabled();
    const token = await this.getAccessToken();
    const mailbox = process.env.EXTERNAL_MAILBOX;
    const path =
      mailbox === 'me'
        ? '/me/messages?$select=id,subject,body,receivedDateTime&$top=50'
        : `/users/${encodeURIComponent(mailbox ?? '')}/messages?$select=id,subject,body,receivedDateTime&$top=50`;

    const response = await this.graphFetch<{ value?: Array<Record<string, any>> }>(
      path,
      token,
    );
    const messages = Array.isArray(response?.value) ? response.value : [];

    return messages.map((message) => ({
      id: String(message.id),
      subject: String(message.subject ?? '(sem assunto)'),
      body: this.normalizeBody(message.body?.content, message.body?.contentType),
      receivedAt: new Date(message.receivedDateTime ?? Date.now()),
    }));
  }

  async getMessage(id: string): Promise<NotificationMessage> {
    this.ensureExternalProviderEnabled();
    const token = await this.getAccessToken();
    const mailbox = process.env.EXTERNAL_MAILBOX;
    const path =
      mailbox === 'me'
        ? `/me/messages/${encodeURIComponent(id)}`
        : `/users/${encodeURIComponent(mailbox ?? '')}/messages/${encodeURIComponent(id)}`;

    const message = await this.graphFetch<Record<string, any>>(path, token);
    return {
      id: String(message.id),
      subject: String(message.subject ?? '(sem assunto)'),
      body: this.normalizeBody(message.body?.content, message.body?.contentType),
      receivedAt: new Date(message.receivedDateTime ?? Date.now()),
    };
  }

  private ensureExternalProviderEnabled(): void {
    if (process.env.ENABLE_EXTERNAL_PROVIDER !== 'true') {
      throw new Error(
        'O provedor externo está desabilitado. Defina ENABLE_EXTERNAL_PROVIDER=true somente quando desejar usar uma integração externa.',
      );
    }

    if (
      !process.env.EXTERNAL_TENANT_ID ||
      !process.env.EXTERNAL_CLIENT_ID ||
      !process.env.EXTERNAL_CLIENT_SECRET ||
      !process.env.EXTERNAL_MAILBOX
    ) {
      throw new Error(
        'Integração externa incompleta. Defina EXTERNAL_TENANT_ID, EXTERNAL_CLIENT_ID, EXTERNAL_CLIENT_SECRET e EXTERNAL_MAILBOX.',
      );
    }
  }

  private async getAccessToken(): Promise<string> {
    const tenantId = process.env.EXTERNAL_TENANT_ID;
    const clientId = process.env.EXTERNAL_CLIENT_ID;
    const clientSecret = process.env.EXTERNAL_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error('Credenciais externas incompletas.');
    }

    const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
    const token = await credential.getToken('https://graph.microsoft.com/.default');
    return token.token;
  }

  private async graphFetch<T>(path: string, token: string): Promise<T> {
    const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      this.logger.error(`Falha na integração externa (${response.status}).`);
      throw new Error(`External provider request failed (${response.status})`);
    }

    return (await response.json()) as T;
  }

  private normalizeBody(content?: string, contentType?: string): string {
    if (!content) return '';
    const normalized =
      contentType?.toLowerCase() === 'html'
        ? content.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/gi, ' ')
        : content;
    return normalized.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
}
