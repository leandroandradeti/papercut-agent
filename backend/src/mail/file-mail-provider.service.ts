import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import { MailMessage, MailProvider } from './mail-provider.interface';

export const FILE_MAIL_PROVIDER = 'FILE_MAIL_PROVIDER';

@Injectable()
export class FileMailProvider extends MailProvider {
  private readonly logger = new Logger(FileMailProvider.name);

  async getNewMessages(): Promise<MailMessage[]> {
    const fixtureDirectory = path.join(process.cwd(), 'test', 'fixtures');
    let files: string[] = [];

    try {
      files = (await fs.readdir(fixtureDirectory))
        .filter((file) => /\.(txt|html)$/i.test(file))
        .filter((file) => /^papercut-/i.test(file));
    } catch (error) {
      this.logger.warn('Nenhum fixture de e-mail encontrado. Usando lista vazia para desenvolvimento.');
      return [];
    }

    const messages = await Promise.all(
      files.map(async (fileName) => {
        const fullPath = path.join(fixtureDirectory, fileName);
        const content = await fs.readFile(fullPath, 'utf8');
        const subject = this.extractSubject(content, fileName);

        return {
          id: fileName,
          subject,
          body: this.normalizeBody(content),
          receivedAt: new Date(),
        };
      }),
    );

    return messages.sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime());
  }

  async getMessage(id: string): Promise<MailMessage> {
    const messages = await this.getNewMessages();
    const match = messages.find((message) => message.id === id);

    if (!match) {
      throw new Error(`Mail fixture ${id} not found`);
    }

    return match;
  }

  private extractSubject(content: string, fileName: string): string {
    const subjectMatch = content.match(/Subject:\s*([^\n]+)/i);
    if (subjectMatch?.[1]) {
      return subjectMatch[1].trim();
    }

    return fileName.replace(/\.(txt|html)$/i, '').replace(/[-_]/g, ' ');
  }

  private normalizeBody(content: string): string {
    const withoutHtml = content.replace(/<[^>]*>/g, '\n');
    const cleaned = withoutHtml.replace(/&nbsp;/gi, ' ');
    return cleaned.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
}
