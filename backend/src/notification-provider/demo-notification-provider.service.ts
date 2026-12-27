import { Injectable, Logger } from '@nestjs/common';
import {
  NotificationMessage,
  NotificationProvider,
} from './notification-provider.interface';

@Injectable()
export class DemoNotificationProvider extends NotificationProvider {
  private readonly logger = new Logger(DemoNotificationProvider.name);

  async getNewMessages(): Promise<NotificationMessage[]> {
    this.logger.log('Usando provedor demonstrativo local');
    return [
      {
        id: 'demo-field-supply-001',
        receivedAt: new Date('2026-01-01T08:00:00Z'),
        subject: 'DemoField Operations — Notificação',
        body: `Os ativos listados abaixo estão com insumos baixos:

Insumos baixos (novo)

demo-field\\Generator Alpha Diesel: 5%
demo-field\\Pump Beta Oil: 3%

Insumos baixos (notificada anteriormente)

demo-field\\Sensor Gamma Filter: 1%`,
      },
      {
        id: 'demo-field-ignored-001',
        receivedAt: new Date('2026-01-01T09:00:00Z'),
        subject: 'Relatório interno',
        body: 'ignorada',
      },
      {
        id: 'demo-field-incident-001',
        receivedAt: new Date('2026-01-01T10:00:00Z'),
        subject: 'DemoField Operations — Notificação',
        body: `Foi identificado um incidente no ativo às 01 de jan. de 2026 11:00:

Ativo: demo-field\\Generator Alpha (Unidade Norte)

Local:

Tipo de incidente: Equipamento fora do ar

Tarefas pendentes: 5`,
      },
    ];
  }

  async getMessage(id: string): Promise<NotificationMessage> {
    const message = (await this.getNewMessages()).find((item) => item.id === id);

    if (!message) {
      throw new Error(`Mensagem demonstrativa ${id} não encontrada`);
    }

    return message;
  }
}
