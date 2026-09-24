import { Injectable, Logger } from '@nestjs/common';
import { MailMessage, MailProvider } from './mail-provider.interface';

@Injectable()
export class MockMailProvider implements MailProvider {
  private readonly logger = new Logger(MockMailProvider.name);

  async getNewMessages(): Promise<MailMessage[]> {
    this.logger.log('Using mock mail provider for local development');
    return [
      {
        id: 'mail-001',
        receivedAt: new Date('2026-09-23T08:00:00Z'),
        subject: 'PaperCut MF Notificação',
        body: `As
impressoras listadas abaixo estão com toner baixo:

Impressoras com toner baixo (novo)

==================================

nbs08\\Printer SHIP P1 Ciano: 5%

Impressoras com toner baixo (notificada anteriormente)

======================================================

nbs08\\Printer SHIP P2 Ciano: 3%

nbs08\\Printer P1 Preto: 1%

nbs08\\Printer REC Amarelo: 1%

nbs08\\Printer ADM Ciano: 1%

nbs08\\Printer HR Magenta: 1% Amarelo: 1%`,
      },
      {
        id: 'mail-002',
        receivedAt: new Date('2026-09-23T09:00:00Z'),
        subject: 'Notificação interna',
        body: 'ignorada',
      },
      {
        id: 'mail-003',
        receivedAt: new Date('2026-09-23T10:00:00Z'),
        subject: 'PaperCut MF Notificação',
        body: `Foi detetado um erro na impressora às 23 de set. de 2026 11:00:00:

Impressora: nbs08\\HP DesignJet T525 (Plotter PROD)

Localização:

Tipo de erro: Dispositivo está fora do ar

Trabalhos na fila: 5`,
      },
    ];
  }

  async getMessage(id: string): Promise<MailMessage> {
    const message = (await this.getNewMessages()).find((item) => item.id === id);

    if (!message) {
      throw new Error(`Mail message ${id} not found`);
    }

    return message;
  }
}
