# Arquitetura

## Visão geral

O PaperCut Agent usa módulos NestJS e injeção de dependências. A aplicação separa fonte de mensagens, ingestão, persistência, consulta e publicação de eventos.

```text
ConfigModule
  -> NotificationProviderModule
  -> NotificationIngestionModule
  -> PrismaModule
  -> DashboardModule
  -> MonitoringModule
```

## Componentes

| Componente | Responsabilidade |
|---|---|
| `NotificationProviderModule` | seleciona provedor local, arquivo local ou externo |
| `NotificationIngestionService` | deduplica, parseia e persiste notificações |
| `FieldNotificationParser` | extrai leituras e incidentes |
| `PrismaService` | conecta ao SQLite |
| `DashboardService` | consulta dados e atualiza pedidos |
| `MonitoringGateway` | publica eventos Socket.IO |
| `MonitorController` | serve `frontend/index.html` |
| `VendorNotificationService` | monta mensagens de solicitação |

## Fluxo de ingestão

1. O provedor retorna mensagens.
2. O assunto é validado.
3. `externalId` é consultado para deduplicação.
4. A notificação recebe estado `PROCESSING`.
5. O parser gera leituras e incidentes.
6. O Prisma cria ou atualiza registros.
7. O estado final vira `PROCESSED` ou `FAILED`.
8. O gateway publica eventos agregados.

## Seleção de provedor

O `useFactory` do módulo seleciona:

- `local` como fallback padrão;
- `local-file` quando `NOTIFICATION_PROVIDER=local-file`;
- `external` somente quando `NOTIFICATION_PROVIDER=external`, `ENABLE_EXTERNAL_PROVIDER=true` e todas as variáveis externas estão preenchidas.

## Decisões

- Interface `NotificationProvider` permite trocar fontes sem alterar a ingestão.
- Parser separado para manter a interpretação fora da persistência.
- Prisma centraliza acesso ao banco.
- SQLite oferece persistência local para desenvolvimento e operação.
- Socket.IO mantém alertas em tempo real sem frontend separado.
- O provedor externo é opt-in para evitar acesso indevido.

## Limitações

- não há autenticação;
- não há fila ou processamento distribuído;
- não há transações explícitas para todo o fluxo;
- o parser depende de texto estruturado;
- o dashboard é um único arquivo HTML fora do backend;
- o modo externo não possui testes de integração.
