# DemoField Windows Overlay

Aplicativo Windows demonstrativo que conecta ao backend via Socket.IO e exibe alertas de insumos e incidentes.

## Executar

No Windows, execute `run.bat` a partir desta pasta. O script compila com o compilador C# do .NET Framework e inicia o overlay.

Por padrão, o overlay tenta conectar em `http://localhost:3002`. Para informar outra URL:

```bat
run.bat http://localhost:3002
```

O overlay reconecta automaticamente, permanece na bandeja do sistema e fecha alertas ao clicar em **Dispensar**. Use o menu da bandeja para sair.

## Integração

O backend deve estar em execução e o navegador/overlay deve alcançar `/api/health` e o Socket.IO. O overlay apenas recebe eventos `DEMOFIELD_NOTIFICATION`; ele não consulta contas, caixas de e-mail ou serviços externos.
