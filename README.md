# PaperCut Agent

![Preview do dashboard PaperCut Agent](docs/assets/preview.png)

PaperCut Agent é uma solução de monitoramento operacional para ativos de campo, níveis de insumos, incidentes, notificações e pedidos de reposição.

## Visão geral

O backend recebe notificações estruturadas, interpreta leituras e incidentes, persiste o estado operacional no Prisma/SQLite, expõe uma API REST e publica alertas em tempo real via Socket.IO. Um dashboard web integrado e um overlay opcional para Windows permitem acompanhar o serviço.

Principais capacidades:

- ingestão e deduplicação de notificações;
- leitura de níveis de insumos e identificação de incidentes;
- criação automática de pedidos de reposição;
- consulta paginada de ativos, insumos, notificações, incidentes e pedidos;
- dashboard responsivo servido pelo próprio backend;
- alertas em tempo real no navegador e no overlay Windows;
- integração externa opcional por Microsoft Graph.

## Arquitetura

```text
Provedor de notificações
  -> processamento e validação
  -> parser de conteúdo
  -> Prisma/SQLite
  -> API REST
  -> dashboard e Socket.IO
  -> overlay Windows opcional
```

Tecnologias:

- Node.js e TypeScript;
- NestJS;
- Prisma e SQLite;
- Jest;
- Socket.IO;
- C#/.NET Framework para o overlay.

## Execução local

Pré-requisitos: Node.js, npm e, para o overlay, Windows com .NET Framework.

1. Configure o backend:

```powershell
cd backend
npm install
npx prisma generate
copy ..\.env.example ..\.env
```

2. Inicie o serviço:

```powershell
npm run start:dev
```

O dashboard fica disponível em `http://localhost:3002/api/monitor` e o health check em `http://localhost:3002/api/health`.

Para carregar dados locais de desenvolvimento no banco SQLite:

```powershell
npm run seed:development
```

Esses dados são destinados apenas ao desenvolvimento e aos testes automatizados. Não representam dados operacionais de uma organização real.

## Configuração

O arquivo `.env.example` contém os parâmetros suportados. Os principais são:

| Variável | Padrão | Finalidade |
|---|---|---|
| `NOTIFICATION_PROVIDER` | `local` | `local`, `local-file` ou `external` |
| `ENABLE_EXTERNAL_PROVIDER` | `false` | habilita o provedor externo |
| `SUPPLY_EMPTY_THRESHOLD` | `0` | limite de insumo vazio |
| `SUPPLY_LOW_THRESHOLD` | `20` | limite de atenção |
| `NOTIFICATION_POLL_INTERVAL_MS` | `30000` | intervalo de consulta |
| `DATABASE_URL` | `file:./dev.db` | banco SQLite |
| `HOST` | `127.0.0.1` | interface de rede |
| `PORT` | `3002` | porta HTTP |
| `CORS_ORIGIN` | `http://localhost:3002` | origem permitida |

Os parâmetros `EXTERNAL_TENANT_ID`, `EXTERNAL_CLIENT_ID`, `EXTERNAL_CLIENT_SECRET` e `EXTERNAL_MAILBOX` devem ser definidos apenas quando a integração externa estiver habilitada.

## Testes e validação

```powershell
cd backend
npm test
npm run build
npm run lint
```

## Overlay Windows

O overlay recebe eventos Socket.IO e pode ser compilado com:

```bat
cd backend\windows-overlay
build.bat
run.bat
```

Documentação detalhada em [frontend/README.md](frontend/README.md), [backend/windows-overlay/README.md](backend/windows-overlay/README.md) e [docs/](docs/).
