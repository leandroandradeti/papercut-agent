# API

Todas as rotas estão sob `/api`.

## Endpoints

| Método | Rota | Resposta principal |
|---|---|---|
| GET | `/health` | `{ status, service, database, thresholds }` |
| GET | `/monitor` | HTML do dashboard |
| GET | `/dashboard` | contagens operacionais |
| GET | `/assets` | `{ items, total, page, limit }` |
| GET | `/assets/:id` | ativo com `supplies` |
| GET | `/supplies` | `{ items, total, page, limit }` |
| GET | `/supplies/low` | insumos acima do vazio e até 20% |
| GET | `/supplies/empty` | insumos até o limite vazio |
| GET | `/asset-incidents` | incidentes com ativo |
| GET | `/restock-requests` | pedidos com nível e fornecedor |
| GET | `/restock-requests/pending` | pedidos pendentes |
| POST | `/restock-requests/:id/send` | pedido atualizado |
| PATCH | `/restock-requests/:id/resolve` | pedido atualizado |
| GET | `/notifications` | notificações processadas |

## Paginação

Rotas de coleção aceitam `page` e `limit`.

- `page`: inteiro mínimo `1`, padrão `1`
- `limit`: inteiro entre `1` e `100`, padrão `20`
- valores inválidos retornam `400 Bad Request`

## Contratos observados

O projeto não contém OpenAPI configurado, apesar da dependência `@nestjs/swagger`. Os contratos devem ser inferidos pelo controller e pelo Prisma.

## Eventos Socket.IO

| Evento | Quando ocorre |
|---|---|
| `PAPERCUT_NOTIFICATION` | notificação agregada com alerta |
| `ASSET_INCIDENT` | incidente persistido |
| `SUPPLY_EMPTY` | leitura vazia |
| `SUPPLY_LOW` | leitura abaixo do limite |
| `RESTOCK_CREATED` | pedido criado |

## Segurança

- não há autenticação;
- CORS é configurado por `CORS_ORIGIN`;
- o gateway Socket.IO usa `origin: false`;
- todas as rotas são públicas no ambiente local.
