# Desenvolvimento

## Objetivo

Este documento descreve como trabalhar no backend, no frontend estático e no overlay preservando o comportamento operacional.

## Preparação

```powershell
cd backend
npm ci
npx prisma generate --schema=./prisma/schema.prisma
npx prisma db push --schema=./prisma/schema.prisma
npm run seed:development
```

## Estrutura

- `backend/src`: módulos NestJS;
- `backend/prisma`: schema e seed;
- `backend/test`: testes e fixtures;
- `frontend`: dashboard estático;
- `backend/windows-overlay`: cliente Windows;
- `docs`: documentação complementar.

## Padrões

- mantenha módulos com responsabilidade única;
- use a interface `NotificationProvider` para novas fontes;
- mantenha o parser separado da persistência;
- use Prisma para acesso ao banco;
- mantenha dados locais de desenvolvimento separados dos dados operacionais;
- não habilite integrações externas por padrão;
- não adicione credenciais ao repositório;
- mantenha README e documentos alinhados ao código.

## Comandos

| Comando | Finalidade |
|---|---|
| `npm run start:dev` | executar com watch |
| `npm run build` | compilar backend |
| `npm test` | executar Jest |
| `npm run lint` | executar ESLint |
| `npm run prisma:generate` | gerar Prisma Client |
| `npm run prisma:studio` | abrir Prisma Studio |
| `npm run seed:development` | carregar dados locais de desenvolvimento |

## Frontend

`frontend/index.html` contém HTML, CSS e JavaScript inline. Não há bundler ou build separado.

Ao alterar o dashboard:

- mantenha os nomes das rotas `/api`;
- preserve os campos usados pelo JavaScript;
- valide a sintaxe do script inline;
- confirme o endpoint `/api/monitor`.

## Qualidade

- Jest cobre o parser;
- ESLint usa configuração flat;
- não há Prettier configurado;
- não há CI/CD;
- não há testes de integração;
- não há cobertura mínima definida.

## Antes de concluir uma alteração

1. executar `npm test`;
2. executar `npm run build`;
3. executar `npm run lint`;
4. validar links de documentação;
5. confirmar que nenhum `.env`, banco local ou segredo foi incluído.
