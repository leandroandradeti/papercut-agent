# Frontend

Este diretório contém a interface estática do DemoField Operations Monitor.

## Arquivo

- `index.html`: dashboard HTML com CSS e JavaScript inline.

## Integração

O backend serve `frontend/index.html` pela rota `/api/monitor`. O dashboard consulta a API em `/api` e conecta ao Socket.IO no mesmo host.

Não há framework frontend, bundler ou build separado. Alterações no HTML são refletidas diretamente pelo controller ao reiniciar o backend.

## Responsabilidades

- apresentação do dashboard;
- filtros e paginação;
- consulta da API;
- atualização automática;
- alertas em tempo real;
- notificações nativas do navegador.
