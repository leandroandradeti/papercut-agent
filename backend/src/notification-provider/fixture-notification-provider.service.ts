import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import {
  NotificationMessage,
  NotificationProvider,
} from './notification-provider.interface';

@Injectable()
export class FixtureNotificationProvider extends NotificationProvider {
  private readonly logger = new Logger(FixtureNotificationProvider.name);

  async getNewMessages(): Promise<NotificationMessage[]> {
    const fixtureDirectory = path.join(process.cwd(), 'test', 'fixtures');
    let files: string[] = [];

    try {
      files = (await fs.readdir(fixtureDirectory))
        .filter((file) => /\.(txt|html)$/i.test(file))
        .filter((file) => /^demofield-/i.test(file));
    } catch {
      this.logger.warn(
        'Nenhum fixture de notificação encontrado. Usando lista vazia.',
      );
      return [];
    }

    const messages = await Promise.all(
      files.map(async (fileName) => {
        const fullPath = path.join(fixtureDirectory, fileName);
        const content = await fs.readFile(fullPath, 'utf8');
        return {
          id: fileName,
          subject: this.extractSubject(content, fileName),
          body: this.normalizeBody(content),
          receivedAt: new Date(),
        };
      }),
    );

    return messages.sort(
      (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime(),
    );
  }

  async getMessage(id: string): Promise<NotificationMessage> {
    const messages = await this.getNewMessages();
    const match = messages.find((message) => message.id === id);

    if (!match) {
      throw new Error(`Fixture de notificação ${id} não encontrado`);
    }

    return match;
  }

  private extractSubject(content: string, fileName: string): string {
    const subjectMatch = content.match(/Subject:\s*([^\n]+)/i);
    if (subjectMatch?.[1]) return subjectMatch[1].trim();
    return fileName
      .replace(/\.(txt|html)$/i, '')
      .replace(/[-_]/g, ' ');
  }

  private normalizeBody(content: string): string {
    return content
      .replace(/<[^>]*>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\r/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
}
