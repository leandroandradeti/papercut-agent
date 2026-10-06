@echo off
setlocal

set "ROOT_DIR=%~dp0"
set "OVERLAY_DIR=%ROOT_DIR%backend\windows-overlay"
set "MONITOR_URL=%~1"
if "%MONITOR_URL%"=="" set "MONITOR_URL=%PAPERCUT_MONITOR_URL%"
if "%MONITOR_URL%"=="" set "MONITOR_URL=http://192.168.90.20:3003"

if "%MONITOR_URL%"=="" (
  echo Informe o endereco do servidor PaperCut.
  echo Exemplo: start-overlay.bat http://192.168.90.20:3003
  echo Tambem pode definir PAPERCUT_MONITOR_URL antes de iniciar.
  exit /b 1
)

set "HEALTH_URL=%MONITOR_URL%/api/health"
curl.exe -fsS --max-time 5 "%HEALTH_URL%" >nul 2>nul
if errorlevel 1 (
  echo Nao foi possivel acessar %HEALTH_URL%.
  echo Confirme o endereco, a porta 3003 e a regra do firewall do servidor.
  exit /b 1
)

tasklist /FI "IMAGENAME eq PaperCutOverlay.exe" 2>nul | find /I "PaperCutOverlay.exe" >nul
if not errorlevel 1 (
  echo O popup C# ja esta em execucao neste computador.
  exit /b 0
)

call "%OVERLAY_DIR%\run.bat" "%MONITOR_URL%"
if errorlevel 1 (
  echo Falha ao iniciar o popup C# neste computador.
  exit /b 1
)

echo Popup C# conectado a %MONITOR_URL%.
endlocal
