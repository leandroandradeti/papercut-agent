import { Injectable, Logger } from '@nestjs/common';
import {
  NotificationMessage,
  NotificationProvider,
} from './notification-provider.interface';

@Injectable()
export class LocalNotificationProvider extends NotificationProvider {
  private readonly logger = new Logger(LocalNotificationProvider.name);

  async getNewMessages(): Promise<NotificationMessage[]> {
    this.logger.log('Usando provedor local de notificações');
    return [
      {
        id: 'local-supply-001',
        receivedAt: new Date('2026-01-01T08:00:00Z'),
        subject: 'PaperCut Agent — Notificação',
        body: `Os ativos listados abaixo estão com insumos baixos:

Insumos baixos (novo)

operacoes\\Gerador G-01 Diesel: 5%
operacoes\\Bomba B-02 Oil: 3%

Insumos baixos (notificada anteriormente)

operacoes\\Sensor S-03 Filter: 1%`,
      },
      {
        id: 'local-ignored-001',
        receivedAt: new Date('2026-01-01T09:00:00Z'),
        subject: 'Relatório interno',
        body: 'ignorada',
      },
      {
        id: 'local-incident-001',
        receivedAt: new Date('2026-01-01T10:00:00Z'),
        subject: 'PaperCut Agent — Notificação',
        body: `Foi identificado um incidente no ativo às 01 de jan. de 2026 11:00:

Ativo: operacoes\\Gerador G-01 (Unidade Norte)

Local:

Tipo de incidente: Equipamento fora do ar

Tarefas pendentes: 5`,
      },
    ];
  }

  async getMessage(id: string): Promise<NotificationMessage> {
    const message = (await this.getNewMessages()).find((item) => item.id === id);

    if (!message) {
      throw new Error(`Mensagem local ${id} não encontrada`);
    }

    return message;
  }
}
