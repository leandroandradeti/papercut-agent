@echo off
setlocal
call "%~dp0build.bat"
if errorlevel 1 exit /b 1
set "MONITOR_URL=%~1"
if "%MONITOR_URL%"=="" set "MONITOR_URL=http://localhost:3002"
start "PaperCut Agent Overlay" "%~dp0bin\PaperCutAgentOverlay.exe" "%MONITOR_URL%"
endlocal