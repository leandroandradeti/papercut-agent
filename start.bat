@echo off
setlocal

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "BACKEND_IP=192.168.90.20"
set "BACKEND_PORT=3003"
set "BACKEND_BIND_HOST=0.0.0.0"
set "BACKEND_URL=http://%BACKEND_IP%:%BACKEND_PORT%"
set "HEALTH_URL=http://localhost:%BACKEND_PORT%/api/health"
set "NODE_OPTIONS=--use-system-ca %NODE_OPTIONS%"

where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale o Node.js LTS e tente novamente.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm nao encontrado. Reinstale o Node.js LTS incluindo npm.
  pause
  exit /b 1
)

if not exist "%BACKEND_DIR%\node_modules\.bin\nest.cmd" goto install_dependencies
if not exist "%BACKEND_DIR%\node_modules\.bin\prisma.cmd" goto install_dependencies
goto dependencies_ready

:install_dependencies
echo Instalando dependencias do backend...
pushd "%BACKEND_DIR%"
call npm install
if errorlevel 1 (
  popd
  echo Falha ao instalar as dependencias do backend.
  echo Confira a conexao com o registro npm e tente novamente.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\nest.cmd" (
  popd
  echo Falha: Nest CLI ausente apos instalar dependencias.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\prisma.cmd" (
  popd
  echo Falha: Prisma CLI ausente apos instalar dependencias.
  pause
  exit /b 1
)
popd

:dependencies_ready
call :check_backend
if not errorlevel 1 goto backend_ready

echo Gerando Prisma Client...
echo Se o download ficar em 0%%, verifique o acesso HTTPS a binaries.prisma.sh.
pushd "%BACKEND_DIR%"
call npm run prisma:generate
if errorlevel 1 (
  popd
  echo Falha ao gerar o Prisma Client. Verifique o acesso HTTPS a binaries.prisma.sh.
  pause
  exit /b 1
)
popd

echo Compilando o backend...
pushd "%BACKEND_DIR%"
call npm run build
if errorlevel 1 (
  popd
  echo Falha ao compilar o backend.
  pause
  exit /b 1
)
popd

echo Iniciando o servidor PaperCut em %BACKEND_URL%...
start "PaperCut Backend" /D "%BACKEND_DIR%" cmd /k "set PORT=%BACKEND_PORT%&& set PAPERCUT_HOST=%BACKEND_BIND_HOST%&& set NODE_OPTIONS=--use-system-ca&& npm start"

echo Aguardando a API ficar pronta...
call :wait_for_backend
if errorlevel 1 (
  echo O backend nao respondeu em %HEALTH_URL%.
  echo Verifique a janela PaperCut Backend para consultar o erro.
  pause
  exit /b 1
)

:backend_ready
echo Backend pronto.
echo Acesso na rede: %BACKEND_URL%
echo Dashboard: %BACKEND_URL%/api/monitor
echo Confirme que o firewall permite conexoes TCP na porta %BACKEND_PORT%.
echo Servidor PaperCut iniciado. Execute start-overlay.bat no PC cliente para abrir o popup local.
exit /b 0

:check_backend
curl.exe -fsS --max-time 2 "%HEALTH_URL%" >nul 2>nul
exit /b %ERRORLEVEL%

:wait_for_backend
for /L %%N in (1,1,30) do (
  call :check_backend
  if not errorlevel 1 exit /b 0
  timeout /t 1 /nobreak >nul
)
exit /b 1