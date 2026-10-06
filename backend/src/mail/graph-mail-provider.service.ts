import { Injectable, Logger } from '@nestjs/common';
import { ClientSecretCredential } from '@azure/identity';
import { FileMailProvider } from './file-mail-provider.service';
import { MailMessage, MailProvider } from './mail-provider.interface';

@Injectable()
export class GraphMailProvider extends MailProvider {
  private readonly logger = new Logger(GraphMailProvider.name);

  async getNewMessages(): Promise<MailMessage[]> {
    if (!this.hasGraphConfiguration()) {
      this.logger.warn('Microsoft Graph não configurado. Usando mensagens locais de fixture.');
      return this.fallbackToLocalMessages();
    }

    try {
      const token = await this.getAccessToken();
      const mailbox = process.env.MICROSOFT_MAILBOX ?? 'me';
      const path =
        mailbox === 'me'
          ? '/me/messages?$select=id,subject,body,receivedDateTime&$top=50'
          : `/users/${encodeURIComponent(mailbox)}/messages?$select=id,subject,body,receivedDateTime&$top=50`;

      const response = await this.graphFetch<{ value?: Array<Record<string, any>> }>(path, token);
      const messages = Array.isArray(response?.value) ? response.value : [];

      return messages.map((message) => ({
        id: String(message.id),
        subject: String(message.subject ?? '(sem assunto)'),
        body: this.normalizeBody(message.body?.content, message.body?.contentType),
        receivedAt: new Date(message.receivedDateTime ?? Date.now()),
      }));
    } catch (error) {
      this.logger.warn(
        `Falha ao consultar Microsoft Graph: ${(error as Error).message}`,
      );
      throw error;
    }
  }

  async getMessage(id: string): Promise<MailMessage> {
    if (!this.hasGraphConfiguration()) {
      return this.fallbackToLocalMessages().then((messages) => {
        const match = messages.find((message) => message.id === id);
        if (!match) {
          throw new Error(`Mail message ${id} not found`);
        }
        return match;
      });
    }

    try {
      const token = await this.getAccessToken();
      const mailbox = process.env.MICROSOFT_MAILBOX ?? 'me';
      const path =
        mailbox === 'me'
          ? `/me/messages/${encodeURIComponent(id)}`
          : `/users/${encodeURIComponent(mailbox)}/messages/${encodeURIComponent(id)}`;

      const message = await this.graphFetch<Record<string, any>>(path, token);
      return {
        id: String(message.id),
        subject: String(message.subject ?? '(sem assunto)'),
        body: this.normalizeBody(message.body?.content, message.body?.contentType),
        receivedAt: new Date(message.receivedDateTime ?? Date.now()),
      };
    } catch (error) {
      this.logger.warn(
        `Falha ao consultar mensagem no Microsoft Graph; usando mensagens locais: ${(error as Error).message}`,
      );
      return this.fallbackToLocalMessages().then((messages) => {
        const match = messages.find((message) => message.id === id);
        if (!match) {
          throw new Error(`Mail message ${id} not found`);
        }
        return match;
      });
    }
  }

  private hasGraphConfiguration(): boolean {
    return Boolean(
      process.env.MICROSOFT_TENANT_ID &&
        process.env.MICROSOFT_CLIENT_ID &&
        process.env.MICROSOFT_CLIENT_SECRET &&
        process.env.MICROSOFT_MAILBOX,
    );
  }

  private async getAccessToken(): Promise<string> {
    const tenantId = process.env.MICROSOFT_TENANT_ID;
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error(
        'Microsoft Graph não configurado. Defina MICROSOFT_TENANT_ID, MICROSOFT_CLIENT_ID e MICROSOFT_CLIENT_SECRET.',
      );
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
      const errorText = await response.text();
      throw new Error(`Graph request failed (${response.status}): ${errorText}`);
    }

    return (await response.json()) as T;
  }

  private normalizeBody(content?: string, contentType?: string): string {
    if (!content) {
      return '';
    }

    const normalized = contentType?.toLowerCase() === 'html' ? this.stripHtml(content) : content;
    return normalized.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }

  private stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/gi, ' ');
  }

  private async fallbackToLocalMessages(): Promise<MailMessage[]> {
    return new FileMailProvider().getNewMessages();
  }
}
