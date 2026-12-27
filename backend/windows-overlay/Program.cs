using System;
using System.Collections.Generic;
using System.Drawing;
using System.Globalization;
using System.Net.Http;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Diagnostics;

namespace DemoFieldOverlay
{
    internal static class Program
    {
        [STAThread]
        private static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new OverlayApplicationContext(args));
        }
    }

    internal sealed class OverlayApplicationContext : ApplicationContext
    {
        private static readonly HttpClient Http = new HttpClient();
        private readonly CancellationTokenSource cancellation = new CancellationTokenSource();
        private readonly OverlayForm overlay;
        private readonly NotifyIcon trayIcon;
        private readonly string configuredUrl;
        private readonly HashSet<string> seenEvents = new HashSet<string>();
        private readonly Queue<string> eventOrder = new Queue<string>();
        private string monitorUrl;

        public OverlayApplicationContext(string[] args)
        {
            configuredUrl = args.Length > 0 ? args[0].TrimEnd('/') : null;
            overlay = new OverlayForm();
            overlay.EnsureHandle();

            ContextMenuStrip menu = new ContextMenuStrip();
            menu.Items.Add("Sair", null, delegate { ExitThread(); });

            trayIcon = new NotifyIcon();
            trayIcon.Icon = SystemIcons.Application;
            trayIcon.Text = "DemoField Operations Monitor";
            trayIcon.ContextMenuStrip = menu;
            trayIcon.Visible = true;

            Task.Run(async delegate
            {
                await ConnectLoop(cancellation.Token);
            });
        }

        protected override void ExitThreadCore()
        {
            cancellation.Cancel();
            trayIcon.Visible = false;
            trayIcon.Dispose();
            overlay.Close();
            overlay.Dispose();
            base.ExitThreadCore();
        }

        private async Task ConnectLoop(CancellationToken token)
        {
            while (!token.IsCancellationRequested)
            {
                try
                {
                    monitorUrl = await ResolveMonitorUrl(token);
                    ReportConnection("Conectando ao DemoField Operations Monitor...");

                    using (ClientWebSocket socket = new ClientWebSocket())
                    {
                        Uri socketUrl = BuildSocketUrl(monitorUrl);
                        await socket.ConnectAsync(socketUrl, token);

                        string handshake = await ReceivePacket(socket, token);
                        if (handshake == null || !handshake.StartsWith("0", StringComparison.Ordinal))
                        {
                            throw new InvalidOperationException("Resposta de conex\u00E3o Socket.IO inv\u00E1lida.");
                        }

                        await SendPacket(socket, "40", token);
                        ReportConnection("Aguardando confirmacao Socket.IO...");

                        bool connected = false;
                        while (!token.IsCancellationRequested && socket.State == WebSocketState.Open)
                        {
                            string packet = await ReceivePacket(socket, token);
                            if (packet == null) break;

                            if (packet == "2")
                            {
                                await SendPacket(socket, "3", token);
                            }
                            else if (packet.StartsWith("40", StringComparison.Ordinal))
                            {
                                connected = true;
                                ReportConnection("Alertas em tempo real conectados");
                            }
                            else if (packet.StartsWith("42", StringComparison.Ordinal))
                            {
                                HandleSocketEvent(packet.Substring(2));
                            }
                            else if (packet == "1")
                            {
                                break;
                            }
                        }

                        if (connected && !token.IsCancellationRequested)
                        {
                            ReportConnection("Conex\u00E3o perdida; reconectando...");
                        }
                    }
                }
                catch (OperationCanceledException)
                {
                    break;
                }
                catch (Exception incident)
                {
                    ReportConnection("Sem conex\u00E3o com o monitor; tentando novamente...");
                    Debug.WriteLine(incident.ToString());
                }

                try
                {
                    await Task.Delay(5000, token);
                }
                catch (OperationCanceledException)
                {
                    break;
                }
            }
        }

        private async Task<string> ResolveMonitorUrl(CancellationToken token)
        {
            if (!String.IsNullOrEmpty(configuredUrl))
            {
                await CheckHealth(configuredUrl, token);
                return configuredUrl;
            }

            string[] candidates = new string[]
            {
                "http://localhost:3003",
                "http://localhost:3002",
                "http://localhost:3000"
            };

            foreach (string candidate in candidates)
            {
                try
                {
                    await CheckHealth(candidate, token);
                    return candidate;
                }
                catch (OperationCanceledException)
                {
                    throw;
                }
                catch (Exception)
                {
                }
            }

            throw new InvalidOperationException("API do DemoField Operations Monitor n\u00E3o encontrada nas portas 3003, 3002 ou 3000.");
        }

        private static async Task CheckHealth(string baseUrl, CancellationToken token)
        {
            using (HttpResponseMessage response = await Http.GetAsync(baseUrl.TrimEnd('/') + "/api/health", token))
            {
                if (!response.IsSuccessStatusCode)
                {
                    throw new InvalidOperationException("API indisponivel em " + baseUrl);
                }
            }
        }

        private static Uri BuildSocketUrl(string baseUrl)
        {
            UriBuilder builder = new UriBuilder(baseUrl);
            builder.Scheme = builder.Scheme == "https" ? "wss" : "ws";
            builder.Path = "/socket.io/";
            builder.Query = "EIO=4&transport=websocket";
            return builder.Uri;
        }

        private static async Task<string> ReceivePacket(ClientWebSocket socket, CancellationToken token)
        {
            byte[] buffer = new byte[8192];
            using (System.IO.MemoryStream stream = new System.IO.MemoryStream())
            {
                WebSocketReceiveResult result;
                do
                {
                    result = await socket.ReceiveAsync(new ArraySegment<byte>(buffer), token);
                    if (result.MessageType == WebSocketMessageType.Close) return null;
                    stream.Write(buffer, 0, result.Count);
                }
                while (!result.EndOfMessage);

                return Encoding.UTF8.GetString(stream.ToArray());
            }
        }

        private static Task SendPacket(ClientWebSocket socket, string packet, CancellationToken token)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(packet);
            return socket.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, token);
        }

        private void HandleSocketEvent(string json)
        {
            try
            {
                JavaScriptSerializer serializer = new JavaScriptSerializer();
                object[] eventPacket = serializer.DeserializeObject(json) as object[];
                if (eventPacket == null || eventPacket.Length < 2 || !String.Equals(Convert.ToString(eventPacket[0]), "DEMOFIELD_NOTIFICATION", StringComparison.Ordinal)) return;

                Dictionary<string, object> payload = eventPacket[1] as Dictionary<string, object>;
                if (payload == null) return;

                string externalId = GetString(payload, "externalId");
                if (!String.IsNullOrEmpty(externalId) && !RememberEvent(externalId)) return;

                Dictionary<string, object> supply = GetObject(payload, "lowestSupply");
                Dictionary<string, object> assetIncident = FirstObject(payload, "assetIncidents");
                if (supply == null && assetIncident == null) return;

                AlertData alert = new AlertData();
                alert.AssetName = supply != null ? GetString(supply, "assetName") : GetString(assetIncident, "assetName");
                alert.SupplyType = supply != null ? GetString(supply, "supplyType") : "";
                alert.Percentage = supply != null ? GetNumber(supply, "percentage") : -1;
                alert.Status = supply != null ? GetString(supply, "status") : "INCIDENT";
                alert.LastReadAt = supply != null ? GetString(supply, "lastReadAt") : GetString(assetIncident, "detectedAt");
                alert.IncidentType = supply == null ? GetString(assetIncident, "incidentType") : "";
                alert.ExtraCount = Math.Max(0, GetArrayLength(payload, "alertReadings") - 1);
                alert.Subject = GetString(payload, "subject");

                overlay.BeginInvoke(new Action(delegate { overlay.ShowAlert(alert); }));
            }
            catch (Exception incident)
            {
                Debug.WriteLine("Falha ao interpretar alerta DemoField: " + incident.Message);
            }
        }

        private bool RememberEvent(string id)
        {
            lock (seenEvents)
            {
                if (seenEvents.Contains(id)) return false;
                seenEvents.Add(id);
                eventOrder.Enqueue(id);
                while (eventOrder.Count > 200)
                {
                    seenEvents.Remove(eventOrder.Dequeue());
                }
                return true;
            }
        }

        private void ReportConnection(string message)
        {
            if (overlay.IsDisposed || !overlay.IsHandleCreated) return;
            overlay.BeginInvoke(new Action(delegate { overlay.ShowConnection(message); }));
        }

        private static Dictionary<string, object> GetObject(Dictionary<string, object> source, string key)
        {
            object value;
            return source != null && source.TryGetValue(key, out value) ? value as Dictionary<string, object> : null;
        }

        private static Dictionary<string, object> FirstObject(Dictionary<string, object> source, string key)
        {
            object value;
            object[] items = source != null && source.TryGetValue(key, out value) ? value as object[] : null;
            return items != null && items.Length > 0 ? items[0] as Dictionary<string, object> : null;
        }

        private static int GetArrayLength(Dictionary<string, object> source, string key)
        {
            object value;
            object[] items = source != null && source.TryGetValue(key, out value) ? value as object[] : null;
            return items == null ? 0 : items.Length;
        }

        private static string GetString(Dictionary<string, object> source, string key)
        {
            object value;
            return source != null && source.TryGetValue(key, out value) && value != null ? Convert.ToString(value, CultureInfo.InvariantCulture) : "";
        }

        private static int GetNumber(Dictionary<string, object> source, string key)
        {
            object value;
            return source != null && source.TryGetValue(key, out value) ? Convert.ToInt32(value, CultureInfo.InvariantCulture) : 0;
        }
    }

    internal sealed class AlertData
    {
        public string AssetName;
        public string SupplyType;
        public int Percentage;
        public string Status;
        public string LastReadAt;
        public string IncidentType;
        public int ExtraCount;
        public string Subject;
    }

    internal sealed class OverlayForm : Form
    {
        private readonly Label titleLabel;
        private readonly Label messageLabel;
        private readonly Label timeLabel;
        private readonly Label brandLabel;
        private readonly Button closeButton;
        private readonly Button actionButton;
        private readonly Panel accent;
        private readonly System.Windows.Forms.Timer hideTimer;
        private readonly Color amber = Color.FromArgb(217, 119, 6);
        private readonly Color red = Color.FromArgb(220, 38, 38);

        public OverlayForm()
        {
            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            TopMost = true;
            StartPosition = FormStartPosition.Manual;
            Size = new Size(390, 174);
            BackColor = Color.White;
            Font = new Font("Segoe UI", 9F, FontStyle.Regular);

            Panel surface = new Panel();
            surface.Dock = DockStyle.Fill;
            surface.BackColor = Color.White;
            Controls.Add(surface);

            accent = new Panel();
            accent.Dock = DockStyle.Left;
            accent.Width = 4;
            accent.BackColor = amber;
            Controls.Add(accent);
            accent.BringToFront();

            closeButton = new Button();
            closeButton.Text = "x";
            closeButton.FlatStyle = FlatStyle.Flat;
            closeButton.FlatAppearance.BorderSize = 0;
            closeButton.ForeColor = Color.FromArgb(100, 116, 139);
            closeButton.BackColor = Color.White;
            closeButton.Size = new Size(28, 26);
            closeButton.Location = new Point(354, 8);
            closeButton.Click += delegate { Hide(); };
            surface.Controls.Add(closeButton);

            brandLabel = new Label();
            brandLabel.Text = "DEMOFIELD MONITOR  -  AGORA";
            brandLabel.ForeColor = Color.FromArgb(100, 116, 139);
            brandLabel.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
            brandLabel.AutoSize = true;
            brandLabel.Location = new Point(17, 15);
            surface.Controls.Add(brandLabel);

            titleLabel = new Label();
            titleLabel.Text = "Insumo em aten\u00E7\u00E3o";
            titleLabel.ForeColor = Color.FromArgb(23, 43, 77);
            titleLabel.Font = new Font("Segoe UI", 12F, FontStyle.Bold);
            titleLabel.AutoSize = true;
            titleLabel.Location = new Point(17, 39);
            surface.Controls.Add(titleLabel);

            messageLabel = new Label();
            messageLabel.Text = "Aguardando alertas do DemoField...";
            messageLabel.ForeColor = Color.FromArgb(51, 65, 85);
            messageLabel.Font = new Font("Segoe UI", 10F, FontStyle.Regular);
            messageLabel.AutoSize = false;
            messageLabel.Size = new Size(325, 38);
            messageLabel.Location = new Point(17, 67);
            surface.Controls.Add(messageLabel);

            timeLabel = new Label();
            timeLabel.Text = "Conectando ao monitor";
            timeLabel.ForeColor = Color.FromArgb(100, 116, 139);
            timeLabel.Font = new Font("Segoe UI", 8F, FontStyle.Regular);
            timeLabel.AutoSize = true;
            timeLabel.Location = new Point(17, 108);
            surface.Controls.Add(timeLabel);

            actionButton = new Button();
            actionButton.Text = "Dispensar";
            actionButton.FlatStyle = FlatStyle.Flat;
            actionButton.FlatAppearance.BorderColor = Color.FromArgb(226, 232, 240);
            actionButton.FlatAppearance.BorderSize = 1;
            actionButton.BackColor = Color.White;
            actionButton.ForeColor = Color.FromArgb(22, 119, 249);
            actionButton.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
            actionButton.Size = new Size(112, 28);
            actionButton.Location = new Point(17, 132);
            actionButton.Click += delegate { Hide(); };
            surface.Controls.Add(actionButton);

            hideTimer = new System.Windows.Forms.Timer();
            hideTimer.Interval = 14000;
            hideTimer.Tick += delegate
            {
                hideTimer.Stop();
                Hide();
            };
        }

        protected override bool ShowWithoutActivation
        {
            get { return true; }
        }

        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams parameters = base.CreateParams;
                parameters.ExStyle |= 0x00000080 | 0x08000000;
                return parameters;
            }
        }

        public void EnsureHandle()
        {
            GC.KeepAlive(Handle);
        }

        public void ShowConnection(string message)
        {
            if (IsDisposed) return;
            if (InvokeRequired)
            {
                BeginInvoke(new Action<string>(ShowConnection), message);
                return;
            }
            timeLabel.Text = message;
        }

        public void ShowAlert(AlertData alert)
        {
            if (IsDisposed) return;
            if (InvokeRequired)
            {
                BeginInvoke(new Action<AlertData>(ShowAlert), alert);
                return;
            }

            bool isEmpty = String.Equals(alert.Status, "EMPTY", StringComparison.OrdinalIgnoreCase) || alert.Percentage <= 0;
            bool isIncident = alert.Percentage < 0;
            accent.BackColor = isIncident ? Color.FromArgb(22, 119, 249) : isEmpty ? red : amber;
            titleLabel.Text = isIncident ? "Alerta do ativo" : isEmpty ? "Insumo vazio" : "Insumo em aten\u00E7\u00E3o";
            titleLabel.ForeColor = isIncident ? Color.FromArgb(22, 119, 249) : isEmpty ? red : amber;
            messageLabel.Text = isIncident
                ? alert.AssetName + "  -  " + alert.IncidentType
                : alert.AssetName + "  -  " + alert.SupplyType + "  -  " + alert.Percentage.ToString(CultureInfo.InvariantCulture) + "%";
            timeLabel.Text = "\u00DAltima leitura: " + FormatReadingTime(alert.LastReadAt)
                + (alert.ExtraCount > 0 ? "  -  +" + alert.ExtraCount.ToString(CultureInfo.InvariantCulture) + " insumo(es) em alerta" : "");

            Rectangle area = Screen.PrimaryScreen.WorkingArea;
            Location = new Point(area.Right - Width - 16, area.Bottom - Height - 16);
            if (!Visible) Show();
            TopMost = true;
            BringToFront();
            hideTimer.Stop();
            hideTimer.Start();
        }

        private static string FormatReadingTime(string value)
        {
            DateTime parsed;
            if (String.IsNullOrEmpty(value) || !DateTime.TryParse(value, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out parsed))
            {
                return "hor\u00E1rio indispon\u00EDvel";
            }
            return parsed.ToLocalTime().ToString("dd/MM/yyyy HH:mm", CultureInfo.GetCultureInfo("pt-BR"));
        }
    }
}