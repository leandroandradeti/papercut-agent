# Segurança

## Estado atual

O projeto demonstrativo não implementa autenticação ou autorização. Todas as rotas REST e eventos Socket.IO são acessíveis sem identidade.

## Configuração

- `ENABLE_EXTERNAL_PROVIDER=false` por padrão;
- o provedor externo requer opt-in explícito;
- `.env.example` contém apenas placeholders;
- `.env` e `backend/prisma/dev.db` são ignorados;
- CORS é configurado por `CORS_ORIGIN`;
- o gateway Socket.IO usa `origin: false`.

## Integração externa

O adaptador externo usa Azure Identity e Microsoft Graph. Para ativação:

- `NOTIFICATION_PROVIDER=external`
- `ENABLE_EXTERNAL_PROVIDER=true`
- `EXTERNAL_TENANT_ID`
- `EXTERNAL_CLIENT_ID`
- `EXTERNAL_CLIENT_SECRET`
- `EXTERNAL_MAILBOX`

Credenciais devem ficar fora do controle de versão.

## Dados

Os dados de demonstração são sintéticos. O projeto não deve receber dados reais em sua versão pública.

## Limitações

- sem usuários ou perfis;
- sem JWT, sessão ou API key;
- sem rate limiting;
- sem auditoria;
- sem política de retenção;
- sem validação de payload específica para todas as rotas;
- sem testes de segurança.

## Recomendações antes de produção

- autenticação e autorização;
- TLS;
- secrets manager;
- validação de entradas;
- limites de requisição;
- auditoria;
- revisão de dependências;
- política de logs sem dados sensíveis.
