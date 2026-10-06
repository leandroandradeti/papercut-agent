# PaperCut Monitor

Backend NestJS em desenvolvimento para monitorar notificações do PaperCut MF, processar toners e erros, registrar histórico e expor uma API REST.

## Fluxo recomendado

Agora a implementação prioriza a validação do parser com e-mails reais em arquivos antes de conectar o Microsoft Graph:

```text
E-mail .txt/.html de exemplo
          ↓
       Parser
          ↓
      PostgreSQL
          ↓
        API
          ↓
        React
```

Isso permite testar casos reais do PaperCut em fixtures locais e evoluir para a caixa de entrada do Microsoft Graph depois.

## Estrutura

- `backend/` — API NestJS, Prisma e módulos de processamento
- `backend/test/fixtures/` — exemplos reais do PaperCut em formato de arquivo
- `docker-compose.yml` — PostgreSQL local
- `.env.example` — ambiente base

## Backend

- Prisma schema em `backend/prisma/schema.prisma`
- Parser do PaperCut em `backend/src/papercut/papercut.parser.ts`
- Provider local em `backend/src/mail/file-mail-provider.service.ts`
- WebSocket em `backend/src/notifications/notifications.gateway.ts`
- Endpoints REST em `backend/src/dashboard/dashboard.controller.ts`

## Execução

### Sem Docker

1. Ajuste as variáveis em `backend/.env`.
2. Use SQLite local:
   `DATABASE_URL="file:./dev.db"`
   `PORT=3002`
3. Rode o backend:
   `cd backend && npm install && npx prisma generate --schema=./prisma/schema.prisma && npx prisma db push --schema=./prisma/schema.prisma && npm run start:dev`

### Com Docker

1. Ajuste as variáveis em `backend/.env`.
2. Inicie o PostgreSQL:
   `docker compose up -d`
3. Rode o backend:
   `cd backend && npm install && npx prisma generate --schema=./prisma/schema.prisma && npm run start:dev`

## Observações

- A leitura de e-mails foi separada por provider para permitir troca futura entre arquivos locais, Microsoft Graph e IMAP.
- O parser foi isolado e validado com fixtures do PaperCut antes da integração de e-mail real.
- A API foi pensada para atender dashboard e agentes externos por REST e WebSocket.

