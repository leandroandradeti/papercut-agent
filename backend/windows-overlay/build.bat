@echo off
setlocal
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo Compilador C# do .NET Framework nao encontrado.
  exit /b 1
)
if not exist "bin" mkdir "bin"
"%CSC%" /nologo /target:winexe /out:bin\PaperCutAgentOverlay.exe /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll Program.cs
if errorlevel 1 exit /b 1
echo Compilado: bin\PaperCutAgentOverlay.exe
endlocal