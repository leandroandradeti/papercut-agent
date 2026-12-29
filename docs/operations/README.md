# Operação

## Instalação local

```powershell
cd backend
Copy-Item ..\.env.example .env
npm install
npx prisma generate --schema=./prisma/schema.prisma
npx prisma db push --schema=./prisma/schema.prisma
npm run seed:development
npm run start:dev
```

## URLs locais

- Dashboard: `http://localhost:3002/api/monitor`
- Health: `http://localhost:3002/api/health`
- Resumo: `http://localhost:3002/api/dashboard`

## Estrutura do frontend

`frontend/index.html` é servido pelo backend na rota `/api/monitor`. O arquivo contém CSS e JavaScript inline e não possui build separado.

## Comandos

| Comando | Uso |
|---|---|
| `npm run start:dev` | desenvolvimento |
| `npm run build` | build |
| `npm start` | execução compilada |
| `npm test` | testes |
| `npm run lint` | lint |
| `npm run prisma:generate` | gerar Prisma Client |
| `npm run prisma:studio` | abrir Prisma Studio |
| `npm run seed:development` | carregar dados locais de desenvolvimento |

## Troubleshooting

### Prisma Client ausente

```powershell
npm run prisma:generate
```

### Banco não criado

```powershell
npx prisma db push --schema=./prisma/schema.prisma
```

### Aplicação não responde

- confirme `HOST` e `PORT`;
- confirme que o processo está ativo;
- consulte `/api/health`.

### Provedor externo não selecionado

Confirme:

- `NOTIFICATION_PROVIDER=external`;
- `ENABLE_EXTERNAL_PROVIDER=true`;
- todas as variáveis externas preenchidas.

Caso a configuração externa esteja incompleta, o módulo seleciona o provedor local.

## Overlay Windows

Na pasta `backend/windows-overlay`:

```bat
run.bat http://localhost:3002
```

O overlay depende do backend e não consulta serviços externos diretamente.
