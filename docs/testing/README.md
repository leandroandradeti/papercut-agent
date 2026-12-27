# Testes e qualidade

## Testes atuais

O único arquivo de teste é `backend/test/field-notification.parser.spec.ts`.

Ele cobre:

- reconhecimento de assunto;
- leitura única;
- múltiplas leituras na mesma linha;
- incidente;
- limites vazios e baixos.

## Execução

```powershell
cd backend
npm test
npm run build
npm run lint
```

## Cobertura não implementada

- testes de integração do NestJS;
- testes da API REST;
- testes do Prisma;
- testes de deduplicação;
- testes dos provedores;
- testes do modo externo;
- testes do dashboard;
- testes do overlay.

## Qualidade

O projeto usa ESLint 9 com configuração flat (`eslint.config.mjs`) e TypeScript. O lint usa `tsconfig.eslint.json`.

Não há CI/CD configurado para executar testes automaticamente.
