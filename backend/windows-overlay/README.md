# PaperCut Windows Overlay

Small Windows tray app that listens for `PAPERCUT_NOTIFICATION` over the backend Socket.IO WebSocket and displays a topmost toner alert.

## Build and run

Run `run.bat` to compile with the C# compiler included with the .NET Framework and start the overlay. By default it connects to `http://localhost:3003`.

On the server, run the repository-root `start.bat` to build/start only the backend. It listens on port `3003` on all network interfaces and keeps the backend in the same terminal; press `Ctrl+C` there to stop it. The dashboard URL is `http://192.168.90.20:3003/api/monitor`. If the server's LAN IP or port differs, update `BACKEND_IP` and `BACKEND_PORT` near the top of `start.bat`. Allow inbound TCP traffic on that port in Windows Firewall.

### Run the backend with NSSM

The same `start.bat` supports `--service` mode for NSSM. It installs missing dependencies, generates Prisma Client, builds the backend, then runs Node in the foreground so NSSM can supervise it. Install Node.js system-wide or make it available on `PATH` to the Windows service account.

From an elevated PowerShell, install the service (adjust the project path and NSSM path if needed):

```powershell
$nssm = "C:\nssm-2.24\win64\nssm.exe"
$root = "C:\dev\papercut-agent"
$logs = "C:\ProgramData\PaperCutMonitor\logs"
$service = "Dev - Papercut Monitor"
New-Item -ItemType Directory -Force $logs | Out-Null
& $nssm install $service $env:ComSpec '/d /s /c ""C:\dev\papercut-agent\start.bat" --service"'
& $nssm set $service AppDirectory $root
& $nssm set $service AppStdout "$logs\stdout.log"
& $nssm set $service AppStderr "$logs\stderr.log"
& $nssm set $service AppExit Default Restart
& $nssm set $service AppRestartDelay 5000
& $nssm set $service Start SERVICE_AUTO_START
& $nssm start $service
```

Do not launch `start.bat` with `cmd /k` or rely on its default interactive mode for NSSM. Use `--service`; this keeps the backend process attached to the service. Review the NSSM stdout/stderr logs if startup fails.

On each Windows client, run `start-overlay.bat http://SERVER-OR-IP:3003` from the repository root. This verifies the remote backend health endpoint and starts the overlay locally, so the popup appears on that user's desktop. It reuses an already-running overlay.

You can also set `PAPERCUT_MONITOR_URL` on the client and run `start-overlay.bat` without an argument.

Pass a different backend URL when needed:

```bat
run.bat http://localhost:3002
```

The overlay reconnects automatically. It stays in the Windows notification area between alerts and shows each new alert above regular windows. Click **Dispensar** to close an alert. Right-click the tray icon and choose **Sair** to exit. The browser dashboard is not opened by this app.

The backend must be running with Microsoft Graph configured. Email polling defaults to every 30 seconds and can be changed with `PAPERCUT_POLL_INTERVAL_MS` (minimum 10000).