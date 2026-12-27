@echo off
setlocal
call "%~dp0build.bat"
if errorlevel 1 exit /b 1
set "MONITOR_URL=%~1"
if "%MONITOR_URL%"=="" set "MONITOR_URL=http://localhost:3002"
start "DemoField Operations Monitor Overlay" "%~dp0bin\DemoFieldOverlay.exe" "%MONITOR_URL%"
endlocal