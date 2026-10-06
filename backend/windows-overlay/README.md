# PaperCut Windows Overlay

Small Windows tray app that listens for `PAPERCUT_NOTIFICATION` over the backend Socket.IO WebSocket and displays a topmost toner alert.

## Build and run

Run `run.bat` to compile with the C# compiler included with the .NET Framework and start the overlay. By default it connects to `http://localhost:3003`.

On the server, run the repository-root `start.bat` to build/start only the backend.

On each Windows client, run `start-overlay.bat http://SERVER-OR-IP:3003` from the repository root. This verifies the remote backend health endpoint and starts the overlay locally, so the popup appears on that user's desktop. It reuses an already-running overlay.

You can also set `PAPERCUT_MONITOR_URL` on the client and run `start-overlay.bat` without an argument.

Pass a different backend URL when needed:

```bat
run.bat http://localhost:3002
```

The overlay reconnects automatically. It stays in the Windows notification area between alerts and shows each new alert above regular windows. Click **Dispensar** to close an alert. Right-click the tray icon and choose **Sair** to exit. The browser dashboard is not opened by this app.

The backend must be running with Microsoft Graph configured. Email polling defaults to every 30 seconds and can be changed with `PAPERCUT_POLL_INTERVAL_MS` (minimum 10000).