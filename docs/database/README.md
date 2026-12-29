# Banco de dados

## Tecnologia

O projeto usa Prisma Client com SQLite. `DATABASE_URL` define a localização do banco.

O ambiente local usa:

```text
DATABASE_URL=file:./dev.db
```

## Modelo

```text
FieldAsset 1 --- N SupplyLevel
SupplyLevel 1 --- N SupplyReading
SupplyLevel 1 --- N RestockRequest
FieldAsset 1 --- N AssetIncident
Vendor 1 --- N RestockRequest
```

## Entidades

| Modelo | Finalidade |
|---|---|
| `FieldAsset` | ativo de campo |
| `SupplyLevel` | nível atual de um insumo |
| `SupplyReading` | leitura histórica |
| `AssetIncident` | incidente associado ao ativo |
| `Vendor` | fornecedor de reposição |
| `RestockRequest` | pedido de reposição |
| `ProcessedNotification` | controle de processamento e deduplicação |

## Chaves e unicidade

- `FieldAsset.label` é único.
- `SupplyLevel` é único por `assetId + supplyType`.
- `ProcessedNotification.externalId` é único.

## Estados

`SupplyStatus`: `MONITORING`, `EMPTY`, `RESOLVED`.

`RestockStatus`: `PENDING`, `SENT`, `RESOLVED`, `CANCELLED`.

`ProcessedNotificationStatus`: `PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`.

## Migrations

Não há migrations versionadas. O README de execução usa `prisma db push`.

## Seed

`npm run seed:development` cria dados locais exclusivamente para desenvolvimento e testes:

- três ativos;
- quatro níveis;
- uma notificação processada;
- um incidente;
- um fornecedor;
- um pedido pendente.

O seed usa `upsert` e verificações para reduzir duplicidade.

O seed foi criado para inicialização local de desenvolvimento e testes. Não substitui dados operacionais nem representa uma integração ativa.
