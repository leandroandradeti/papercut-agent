@echo off
setlocal

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "BACKEND_IP=192.168.90.20"
set "BACKEND_PORT=3003"
set "RUN_AS_SERVICE="
if /i "%~1"=="--service" set "RUN_AS_SERVICE=1"

where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale o Node.js LTS e adicione-o ao PATH.
  goto failure
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm nao encontrado. Reinstale o Node.js LTS incluindo npm.
  goto failure
)

pushd "%BACKEND_DIR%"
if errorlevel 1 (
  echo Nao foi possivel acessar a pasta do backend: "%BACKEND_DIR%"
  goto failure
)

if not exist "node_modules\.bin\nest.cmd" call npm install
if errorlevel 1 (
  echo Falha ao instalar as dependencias do backend.
  goto backend_failure
)
if not exist "node_modules\.bin\prisma.cmd" call npm install
if errorlevel 1 (
  echo Falha ao instalar as dependencias do backend.
  goto backend_failure
)

call npm run prisma:generate
if errorlevel 1 (
  echo Falha ao gerar o Prisma Client.
  goto backend_failure
)

call npm run build
if errorlevel 1 (
  echo Falha ao compilar o backend.
  goto backend_failure
)

set "PORT=%BACKEND_PORT%"
set "PAPERCUT_HOST=0.0.0.0"
set "NODE_OPTIONS=--use-system-ca %NODE_OPTIONS%"

echo Iniciando o PaperCut Monitor em http://%BACKEND_IP%:%BACKEND_PORT%/api/monitor
echo O servidor permanecera neste terminal. Pressione Ctrl+C para encerra-lo.
node.exe dist\main.js
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%

:backend_failure
popd

:failure
if not defined RUN_AS_SERVICE pause
exit /b 1
