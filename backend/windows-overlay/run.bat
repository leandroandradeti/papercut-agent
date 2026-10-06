@echo off
setlocal
call "%~dp0build.bat"
if errorlevel 1 exit /b 1
set "MONITOR_URL=%~1"
if "%MONITOR_URL%"=="" set "MONITOR_URL=http://localhost:3003"
start "PaperCut Monitor Overlay" "%~dp0bin\PaperCutOverlay.exe" "%MONITOR_URL%"
endlocal