# DemoField Operations Monitor

## Cabeçalho

- **Nome do projeto:** DemoField Operations Monitor
- **Descrição curta:** API de monitoramento operacional para ativos de campo, níveis de insumos, incidentes, notificações e pedidos de reposição.
- **Tecnologias:** Node.js, TypeScript, NestJS, Prisma, SQLite, Jest, Socket.IO e C#/.NET Framework.
- **Resumo documental:** documentação central do estado implementado, instalação, operação, arquitetura, APIs, dados, segurança, testes e limitações.
- **Data da revisão:** 26/12/2026
- **Avisos:** cenário fictício; não há autenticação; o adaptador externo fica desabilitado por padrão; a versão atual é demonstrativa.

## Parte A — Apresentação do projeto

### A.1 Cabeçalho e tecnologias

DemoField Operations Monitor é uma demonstração pública construída para mostrar uma arquitetura modular de ingestão, persistência, API REST, dashboard local e alertas em tempo real. O projeto não representa uma organização, operação ou cliente real.

Tecnologias efetivamente presentes:

- Node.js e TypeScript
- NestJS
- Prisma com SQLite
- Jest e ts-jest
- Socket.IO
- Azure Identity para o adaptador externo opcional
- C#/.NET Framework para o overlay Windows

### A.2 Resumo executivo

O backend recebe notificações de um provedor, aplica um parser específico, registra ativos e leituras, identifica incidentes, cria pedidos de reposição para insumos vazios e publica eventos em tempo real. O modo padrão usa mensagens demonstrativas locais e não acessa serviços externos.

O projeto oferece:

- API REST sob o prefixo `/api`;
- dashboard HTML em `/api/monitor`;
- health check em `/api/health`;
- Socket.IO para eventos de monitoramento;
- seed sintético com dados consistentes;
- overlay Windows opcional.

### A.3 Preview do sistema

O dashboard é servido diretamente pelo backend e apresenta visão geral, ativos, insumos, notificações, pedidos e relatórios derivados dos dados armazenados.

Fluxo visual:

```text
Provedor local/demo
  -> parser de notificações
  -> persistência Prisma/SQLite
  -> API REST
  -> dashboard HTML
  -> eventos Socket.IO
  -> overlay Windows opcional
```

### A.4 Características principais

- Modo demonstrativo local por padrão.
- Parser isolado para assuntos e conteúdos de notificação.
- Deduplicação por identificador externo.
- Persistência de ativos, insumos, leituras, incidentes e pedidos.
- API REST paginada.
- Eventos em tempo real.
- Configuração por variáveis de ambiente.
- Adaptador externo opt-in.
- Dados fictícios e seed idempotente.

## Parte B — Documentação funcional

### 1. Identificação do projeto

| Campo | Informação |
|---|---|
| Projeto | DemoField Operations Monitor |
| Contexto | Demonstração pública de monitoramento operacional |
| Domínio | Ativos de campo, insumos, incidentes e reposições |
| Público | Avaliadores técnicos, desenvolvedores e usuários de demonstração |
| Status | Demonstração local funcional |

### 2. Visão geral

O sistema transforma notificações estruturadas em registros operacionais. Ele separa o processamento da notificação do estado de cada pedido e mantém um histórico de leituras e incidentes.

### 3. Problema que o sistema resolve

O projeto demonstra como centralizar mensagens operacionais, interpretar níveis de insumos, identificar incidentes e disponibilizar dados para consulta e acompanhamento.

### 4. Escopo e público-alvo

**Incluído**

- ingestão local de mensagens demonstrativas;
- parsing de leituras e incidentes;
- persistência SQLite;
- API REST;
- dashboard HTML;
- eventos Socket.IO;
- overlay Windows.

**Não incluído**

- autenticação e autorização;
- projeto frontend separado com build;
- implantação produtiva;
- integrações externas habilitadas por padrão;
- controle de acesso por perfis.

### 5. Módulos e funcionalidades

| Módulo | Responsabilidade |
|---|---|
| `notification-provider` | seleciona provedor demo, fixture ou externo |
| `notification-ingestion` | identifica, parseia, deduplica e persiste notificações |
| `dashboard` | consulta dados e altera estados de pedidos |
| `monitoring` | publica eventos Socket.IO |
| `database` | inicializa o Prisma |
| `vendors` | monta mensagens demonstrativas para fornecedores |
| `frontend/index.html` | interface HTML local |
| `windows-overlay` | cliente C# para alertas na área de trabalho |

### 6. Tipos de solicitações ou operações

- leitura de nível de insumo;
- identificação de incidente;
- criação automática de pedido de reposição;
- marcação de pedido como enviado;
- resolução de pedido;
- consulta de ativos, insumos, incidentes e notificações.

### 7. Fluxos operacionais

**Processamento de notificação**

1. O provedor retorna mensagens.
2. O assunto é validado pelo padrão `DemoField Operations`.
3. O identificador externo é pesquisado para evitar duplicidade.
4. A mensagem é marcada como `PROCESSING`.
5. O parser extrai leituras e incidentes.
6. Os dados são persistidos.
7. A mensagem é marcada como `PROCESSED` ou `FAILED`.
8. Um evento agregado é publicado quando há alerta.

**Pedido de reposição**

1. Uma leitura com percentual menor ou igual ao limite vazio gera um pedido.
2. Não é criado outro pedido `PENDING` para o mesmo nível.
3. O pedido pode ser marcado como enviado.
4. O pedido pode ser marcado como resolvido.

### 8. Regras de negócio

- Assunto válido: `DemoField Operations` seguido de `Notificação`.
- Deduplicação: `ProcessedNotification.externalId` é único.
- Limite vazio: `SUPPLY_EMPTY_THRESHOLD`, padrão `0`.
- Limite baixo: `SUPPLY_LOW_THRESHOLD`, padrão `20`.
- Insumo vazio: percentual menor ou igual ao limite vazio.
- Insumo em atenção: percentual maior que o limite vazio e menor ou igual ao limite baixo.
- Pedido de reposição: criado apenas para insumo vazio e sem pedido `PENDING` existente.
- O estado do pedido é independente do estado de processamento da notificação.

### 9. Aprovações e responsabilidades, quando aplicável

Não identificado no código analisado. O projeto demonstrativo não implementa aprovações, responsáveis por etapa ou workflow de autorização.

### 10. Status e ciclo de vida

Estados de notificação:

- `PENDING`
- `PROCESSING`
- `PROCESSED`
- `FAILED`

Estados de pedido:

- `PENDING`
- `SENT`
- `RESOLVED`
- `CANCELLED`

Estados de nível:

- `MONITORING`
- `EMPTY`
- `RESOLVED`

### 11. Perfis e permissões

Não implementado. Todas as rotas atuais são públicas dentro do ambiente local.

### 12. Notificações e comunicações

- eventos Socket.IO: `DEMOFIELD_NOTIFICATION`, `ASSET_INCIDENT`, `SUPPLY_EMPTY`, `SUPPLY_LOW` e `RESTOCK_CREATED`;
- mensagens de fornecedor são montadas pelo serviço `VendorNotificationService`, mas não há envio real;
- o overlay recebe `DEMOFIELD_NOTIFICATION`;
- o navegador pode solicitar notificações nativas do sistema.

### 13. Consultas e relatórios

O dashboard consulta:

- resumo operacional;
- ativos;
- insumos;
- insumos vazios;
- insumos abaixo do limite;
- incidentes;
- pedidos;
- notificações processadas.

Os relatórios são derivados dos registros atuais. Não há histórico de leituras disponível por uma rota REST dedicada.

### 14. Situação atual do projeto

Implementado e validado localmente:

- testes do parser;
- build do backend;
- lint;
- geração do Prisma;
- criação do schema SQLite;
- seed demonstrativo;
- execução local;
- health check;
- dashboard;
- APIs REST;
- processamento do provedor demo;
- build do overlay Windows.

Não implementado ou pendente:

- testes de integração;
- autenticação;
- migrations versionadas;
- CI/CD;
- licença explícita;
- changelog;
- documentação de contato;
- implantação produtiva.

## Parte C — Documentação técnica

### 15. Arquitetura geral

A arquitetura segue módulos NestJS e injeção de dependências:

```text
ConfigModule
  -> NotificationProviderModule
  -> NotificationIngestionModule
  -> PrismaModule
  -> DashboardModule
  -> MonitoringModule
```

O provedor é selecionado por `NOTIFICATION_PROVIDER`. O modo `demo` é o padrão. O modo `fixture` lê arquivos sintéticos. O modo `external` somente é escolhido quando `ENABLE_EXTERNAL_PROVIDER=true` e todas as credenciais externas estão presentes.

Detalhes em [docs/architecture/README.md](docs/architecture/README.md).

### 16. Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js |
| Linguagem | TypeScript |
| Backend | NestJS |
| Banco | SQLite via Prisma |
| Testes | Jest e ts-jest |
| Tempo real | Socket.IO |
| Integração externa | Azure Identity + Microsoft Graph |
| Overlay | C#/.NET Framework |

### 17. Estrutura de diretórios e arquivos

```text
backend/
  prisma/
    schema.prisma
    seed-demo.ts
  src/
    dashboard/
    database/
    notification-ingestion/
    notification-provider/
    monitoring/
    vendors/
  test/
    fixtures/
    field-notification.parser.spec.ts
  windows-overlay/
frontend/
  index.html
  README.md
docs/
  architecture/
  api/
  database/
  security/
  testing/
  operations/
  inventory/
.env.example
README.md
```

### 18. Frontend

O frontend fica em `frontend/index.html`. O `MonitorController` lê esse arquivo fora do backend, mas o HTML contém CSS e JavaScript inline. Ele consulta a API, aplica filtros, pagina dados e conecta ao Socket.IO.

Não há framework frontend, build separado ou SPA distribuída.

### 19. Backend

O backend usa NestJS, módulos, controllers, providers, validação global e prefixo `/api`. A aplicação inicia a coleta de notificações após escutar a porta.

### 20. Rotas e endpoints

Todos os endpoints abaixo usam o prefixo `/api`.

| Método | Rota | Finalidade |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/monitor` | Dashboard HTML |
| GET | `/dashboard` | Resumo operacional |
| GET | `/assets` | Lista paginada de ativos |
| GET | `/assets/:id` | Detalhes do ativo e seus insumos |
| GET | `/supplies` | Lista paginada de insumos |
| GET | `/supplies/low` | Insumos abaixo do limite |
| GET | `/supplies/empty` | Insumos vazios |
| GET | `/asset-incidents` | Lista paginada de incidentes |
| GET | `/restock-requests` | Lista paginada de pedidos |
| GET | `/restock-requests/pending` | Pedidos pendentes |
| POST | `/restock-requests/:id/send` | Marca pedido como enviado |
| PATCH | `/restock-requests/:id/resolve` | Resolve pedido |
| GET | `/notifications` | Lista paginada de notificações |

Parâmetros de paginação: `page` e `limit`, com padrões `1` e `20`.

Detalhes em [docs/api/README.md](docs/api/README.md).

### 21. Banco de dados

Prisma usa SQLite e `DATABASE_URL`. O schema contém:

- `FieldAsset`
- `SupplyLevel`
- `SupplyReading`
- `AssetIncident`
- `Vendor`
- `RestockRequest`
- `ProcessedNotification`

Não há migrations versionadas no repositório. A configuração local usa `prisma db push`.

Detalhes em [docs/database/README.md](docs/database/README.md).

### 22. Segurança

O projeto demonstrativo:

- não contém credenciais reais no arquivo de exemplo;
- mantém o provedor externo desabilitado por padrão;
- usa CORS configurável;
- não expõe o corpo de erros externos;
- não implementa autenticação;
- não implementa autorização.

O modo externo exige configuração própria e não deve ser usado com credenciais reais em um repositório público.

Detalhes em [docs/security/README.md](docs/security/README.md).

### 23. Autenticação e autorização

Não implementado. Todas as rotas são acessíveis sem autenticação. A versão atual não possui usuários, perfis, tokens ou políticas de acesso.

### 24. Variáveis de ambiente

| Variável | Padrão | Finalidade |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | URL SQLite |
| `NOTIFICATION_PROVIDER` | `demo` | `demo`, `fixture` ou `external` |
| `ENABLE_EXTERNAL_PROVIDER` | `false` | Habilita integração externa |
| `EXTERNAL_TENANT_ID` | vazio | Tenant próprio |
| `EXTERNAL_CLIENT_ID` | vazio | Cliente próprio |
| `EXTERNAL_CLIENT_SECRET` | vazio | Segredo próprio |
| `EXTERNAL_MAILBOX` | vazio | Caixa própria |
| `SUPPLY_EMPTY_THRESHOLD` | `0` | Limite vazio |
| `SUPPLY_LOW_THRESHOLD` | `20` | Limite baixo |
| `NOTIFICATION_POLL_INTERVAL_MS` | `30000` | Intervalo mínimo de 10 segundos |
| `HOST` | `127.0.0.1` | Interface de escuta |
| `CORS_ORIGIN` | `http://localhost:3002` | Origem permitida |
| `PORT` | `3002` | Porta HTTP |

O arquivo `.env.example` contém apenas placeholders e valores fictícios.

### 25. Dependências e ferramentas

Dependências principais:

- `@nestjs/*`
- `@prisma/client`
- `@azure/identity`
- `socket.io`
- `class-validator`
- `class-transformer`

Ferramentas de desenvolvimento:

- `prisma`
- `typescript`
- `jest`
- `ts-jest`
- `eslint`
- `@typescript-eslint/*`

O `@nestjs/swagger` está presente como dependência, mas não há configuração OpenAPI no código atual.

### 26. Integrações

**Modo demo**

- mensagens locais sintéticas;
- nenhuma chamada externa.

**Modo fixture**

- lê arquivos `demofield-*` em `backend/test/fixtures`.

**Modo external**

- usa Azure Identity e Microsoft Graph;
- requer opt-in e credenciais próprias;
- busca até 50 mensagens;
- usa `EXTERNAL_MAILBOX`, podendo ser `me` ou um identificador de usuário.

### 27. Logs e monitoramento

NestJS registra:

- inicialização da aplicação;
- rotas;
- conexão/desconexão Socket.IO;
- coleta de notificações;
- duplicidade;
- erros de processamento;
- falhas do provedor externo.

Não há agregador de logs, métricas, tracing ou health check externo.

### 28. Testes e qualidade

O único arquivo de teste atual cobre o parser:

- reconhecimento de assunto;
- leitura única;
- múltiplas leituras na mesma linha;
- incidente;
- limites vazios e baixos.

Comandos:

```powershell
cd backend
npm test
npm run build
npm run lint
```

Não há testes de integração, API, banco, provedor ou overlay.

Detalhes em [docs/testing/README.md](docs/testing/README.md).

### 29. Engenharia e decisões técnicas

- Interface de provedor para trocar fontes de mensagem.
- Parser separado da persistência.
- Prisma para acesso tipado ao banco.
- deduplicação por identificador externo;
- modo demo como padrão;
- integração externa opt-in;
- CORS configurável;
- dashboard monolítico porque não há framework ou build frontend separado;
- SQLite para demonstração local.

## Parte D — Instalação, operação e manutenção

### 30. Pré-requisitos

- Node.js LTS
- npm
- PowerShell no Windows
- Windows apenas para o overlay C#

### 31. Instalação

```powershell
cd backend
Copy-Item ..\.env.example .env
npm install
npx prisma generate --schema=./prisma/schema.prisma
npx prisma db push --schema=./prisma/schema.prisma
npm run seed:demo
```

### 32. Configuração inicial

O `.env.example` é o ponto de partida. Para demonstração local, mantenha:

```text
NOTIFICATION_PROVIDER=demo
ENABLE_EXTERNAL_PROVIDER=false
```

Não copie credenciais reais para o repositório.

### 33. Primeiro acesso

Após iniciar o backend:

- dashboard: `http://localhost:3002/api/monitor`
- health: `http://localhost:3002/api/health`
- resumo: `http://localhost:3002/api/dashboard`

### 34. Execução e utilização

```powershell
cd backend
npm run start:dev
```

O modo demo processa mensagens sintéticas e grava dados no SQLite local.

### 35. Comandos operacionais

| Comando | Finalidade |
|---|---|
| `npm run start:dev` | Desenvolvimento com watch |
| `npm run build` | Compila |
| `npm start` | Executa `dist/main.js` |
| `npm test` | Executa Jest |
| `npm run lint` | Executa ESLint |
| `npm run prisma:generate` | Gera Prisma Client |
| `npm run prisma:studio` | Abre Prisma Studio |
| `npm run seed:demo` | Carrega dados sintéticos |

### 36. Guia de utilização

1. Inicie o backend.
2. Acesse `/api/monitor`.
3. Consulte ativos e insumos.
4. Acompanhe notificações e pedidos.
5. Use as rotas REST para integração local.
6. Use o overlay apenas quando o backend estiver disponível.

### 37. Infraestrutura e implantação

Não há Docker, CI/CD ou configuração de implantação produtiva no estado atual. O projeto foi validado em ambiente local com SQLite.

### 38. Manutenção e sustentação

- revise o schema ao alterar entidades;
- mantenha fixtures e testes sincronizados;
- valide o `.env.example` após adicionar variáveis;
- não faça commit de `.env` ou banco local;
- revise dependências antes de atualizar versões.

### 39. Troubleshooting

**Prisma Client não encontrado**

```powershell
npm run prisma:generate
```

**Banco não criado**

```powershell
npx prisma db push --schema=./prisma/schema.prisma
```

**Dashboard indisponível**

- confirme que o backend está em execução;
- confirme `HOST` e `PORT`;
- acesse `/api/health`.

**Modo externo não ativa**

- confirme `NOTIFICATION_PROVIDER=external`;
- confirme `ENABLE_EXTERNAL_PROVIDER=true`;
- confirme todas as quatro variáveis externas;
- use credenciais próprias.

Detalhes em [docs/operations/README.md](docs/operations/README.md).

### 40. FAQ

**O projeto acessa uma conta real?**

Não no modo padrão. O provedor externo só é ativado por configuração explícita.

**Posso usar o projeto sem Docker?**

Sim. A demonstração atual usa SQLite local.

**Há autenticação?**

Não.

**Há migrations?**

Não. O projeto usa `prisma db push` para o ambiente local.

**Há dados reais?**

Não. Os dados são sintéticos e demonstrativos.

## Parte E — Governança e referências

### 41. Pendências e melhorias futuras

- adicionar autenticação e autorização;
- criar migrations;
- adicionar testes de integração;
- separar o frontend em um projeto independente, se houver evolução;
- adicionar observabilidade;
- definir licença;
- criar changelog;
- documentar responsáveis e contatos;
- avaliar atualização das dependências vulneráveis.

### 42. Roadmap e evolução

Possíveis evoluções:

- CI/CD;
- banco relacional produtivo;
- contratos OpenAPI;
- testes de API;
- auditoria;
- monitoramento;
- pipeline de importação;
- frontend reutilizável em projeto independente.

### 43. Versionamento

O `package.json` está na versão `1.0.0`. Não há política de releases ou tags documentada no repositório.

### 44. Changelog

Não identificado no repositório.

### 45. Contribuição

Não há guia de contribuição. Para alterações futuras, mantenha:

- arquitetura modular;
- dados sintéticos;
- modo externo desabilitado por padrão;
- testes focados;
- documentação alinhada ao código.

### 46. Licença

Não identificada no repositório. A ausência de licença deve ser tratada antes da publicação.

### 47. Responsáveis e contatos

Não documentado no repositório.

### 48. Documentação complementar e referências

- [Arquitetura](docs/architecture/README.md)
- [API](docs/api/README.md)
- [Banco de dados](docs/database/README.md)
- [Segurança](docs/security/README.md)
- [Testes](docs/testing/README.md)
- [Operação](docs/operations/README.md)
- [Status documental](docs/inventory/STATUS-DOCUMENTACAO.md)
- [Overlay Windows](backend/windows-overlay/README.md)

## Aviso público

Este repositório utiliza exclusivamente um cenário fictício para demonstração profissional. Antes de publicar uma versão derivada de projeto real, revise o histórico Git, revogue credenciais antigas e obtenha autorização explícita para divulgação.
