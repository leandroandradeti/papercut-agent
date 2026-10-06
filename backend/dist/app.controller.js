"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const app_service_1 = require("./app.service");
let AppController = class AppController {
    appService;
    constructor(appService) {
        this.appService = appService;
    }
    getHello() {
        return this.appService.getHello();
    }
    getHealth() {
        return { status: 'ok', service: 'PaperCut Monitor API' };
    }
    getMonitorPage(response) {
        response.type('html');
        const html = [
            '<!DOCTYPE html>',
            '<html lang="pt-BR">',
            '  <head>',
            '    <meta charset="UTF-8" />',
            '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
            '    <title>PaperCut Monitor</title>',
            '    <style>',
            '      :root {',
            '        --bg: #07111f;',
            '        --bg-2: #0d1727;',
            '        --panel: rgba(15, 23, 42, 0.86);',
            '        --line: rgba(148, 163, 184, 0.18);',
            '        --text: #e5eefb;',
            '        --muted: #8ea3bf;',
            '        --primary: #7dd3fc;',
            '        --cyan: #22d3ee;',
            '        --success: #34d399;',
            '        --warning: #fbbf24;',
            '        --danger: #f87171;',
            '        --shadow: 0 18px 50px rgba(15, 23, 42, 0.45);',
            '      }',
            '      * { box-sizing: border-box; }',
            '      body { margin: 0; min-height: 100vh; font-family: "Segoe UI", Arial, sans-serif; background: radial-gradient(circle at top left, rgba(125, 211, 252, 0.18), transparent 18%), linear-gradient(180deg, #07111f 0%, #0d1727 100%); color: var(--text); }',
            '      .container { max-width: 1400px; margin: 0 auto; padding: 24px 20px 48px; }',
            '      .topbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 22px; }',
            '      .brand { display: flex; align-items: center; gap: 14px; }',
            '      .brand-mark { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, var(--cyan), var(--primary)); display: grid; place-items: center; color: #08121d; font-weight: 800; }',
            '      .title-wrap h1 { margin: 0; font-size: clamp(1.6rem, 2vw, 2.4rem); }',
            '      .subtitle { margin-top: 4px; color: var(--muted); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; }',
            '      .pill { border: 1px solid rgba(125, 211, 252, 0.35); background: rgba(125, 211, 252, 0.08); color: var(--primary); border-radius: 999px; padding: 9px 14px; font-size: 0.8rem; font-weight: 600; }',
            '      .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }',
            '      .stat { background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.8)); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); padding: 16px 18px; }',
            '      .stat-label { color: var(--muted); font-size: 0.76rem; letter-spacing: 0.1em; text-transform: uppercase; }',
            '      .stat-value { margin-top: 10px; font-size: clamp(1.8rem, 2.4vw, 2.6rem); font-weight: 800; }',
            '      .stat-value.small { font-size: 1.4rem; }',
            '      .panel-grid { display: grid; grid-template-columns: 1.7fr 1fr; gap: 20px; }',
            '      .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 22px; box-shadow: var(--shadow); overflow: hidden; }',
            '      .panel-header { padding: 18px 20px 14px; border-bottom: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 12px; }',
            '      .panel-title { margin: 0; font-size: 1.05rem; font-weight: 700; }',
            '      .panel-badge { background: rgba(125, 211, 252, 0.08); border: 1px solid rgba(125, 211, 252, 0.2); color: var(--primary); padding: 6px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 700; }',
            '      .panel-body { padding: 18px 20px 20px; }',
            '      .printer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px; }',
            '      .printer-card { background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(15, 23, 42, 0.9)); border: 1px solid var(--line); border-radius: 18px; padding: 16px; min-height: 210px; }',
            '      .printer-top { display: flex; justify-content: space-between; gap: 12px; align-items: start; margin-bottom: 14px; }',
            '      .printer-name { font-size: 1.02rem; font-weight: 700; letter-spacing: 0.01em; }',
            '      .printer-badge { font-size: 0.72rem; font-weight: 700; padding: 5px 8px; border-radius: 999px; border: 1px solid transparent; }',
            '      .badge-ok { background: rgba(52, 211, 153, 0.12); border-color: rgba(52, 211, 153, 0.25); color: var(--success); }',
            '      .badge-warning { background: rgba(251, 191, 36, 0.12); border-color: rgba(251, 191, 36, 0.22); color: var(--warning); }',
            '      .badge-danger { background: rgba(248, 113, 113, 0.12); border-color: rgba(248, 113, 113, 0.25); color: var(--danger); }',
            '      .toner-list { display: grid; gap: 10px; }',
            '      .toner-row { display: grid; grid-template-columns: 75px 1fr auto; align-items: center; gap: 8px; font-size: 0.82rem; }',
            '      .toner-label { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text); }',
            '      .toner-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--color, #8ea3bf); box-shadow: 0 0 12px rgba(255,255,255,0.2); }',
            '      .progress { position: relative; width: 100%; height: 8px; background: rgba(148, 163, 184, 0.12); border-radius: 999px; overflow: hidden; }',
            '      .progress > span { display: block; height: 100%; border-radius: inherit; background: var(--bar, linear-gradient(90deg, var(--success), #8ef0b5)); }',
            '      .toner-value { font-weight: 700; min-width: 42px; text-align: right; color: var(--text); }',
            '      .alert-list, .email-list { display: grid; gap: 12px; }',
            '      .alert-item, .email-item { border: 1px solid var(--line); border-radius: 14px; background: rgba(15, 23, 42, 0.6); padding: 12px 14px; }',
            '      .row-head { display: flex; justify-content: space-between; gap: 10px; align-items: center; }',
            '      .muted { color: var(--muted); }',
            '      .tag { display: inline-flex; align-items: center; padding: 5px 8px; border-radius: 999px; font-size: 0.7rem; font-weight: 700; }',
            '      .tag-critico { background: rgba(251,191,36,0.12); color: var(--warning); }',
            '      .tag-vazio { background: rgba(248,113,113,0.14); color: var(--danger); }',
            '      .tag-ok { background: rgba(52,211,153,0.12); color: var(--success); }',
            '      .tag-info { background: rgba(125,211,252,0.12); color: var(--primary); }',
            '      .search { width: min(320px, 100%); background: rgba(15, 23, 42, 0.68); border: 1px solid var(--line); border-radius: 12px; color: var(--text); padding: 10px 12px; outline: none; }',
            '      .search::placeholder { color: var(--muted); }',
            '      .search:focus-visible, .refresh-button:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }',
            '      .refresh-button { width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 10px; background: rgba(125, 211, 252, 0.08); color: var(--primary); font-size: 1.25rem; cursor: pointer; }',
            '      .refresh-button:hover { background: rgba(125, 211, 252, 0.16); }',
            '      .top-actions { display: flex; align-items: center; gap: 10px; }',
            '      .status-dot { display: inline-block; width: 8px; height: 8px; margin-right: 7px; border-radius: 50%; background: var(--success); }',
            '      .status-error .status-dot { background: var(--danger); }',
            '      .printer-card, .alert-item, .email-item { border-radius: 12px; }',
            '      .empty-state { color: var(--muted); padding: 18px 6px; text-align: center; }',
            '      @media (max-width: 980px) { .panel-grid { grid-template-columns: 1fr; } }',
            '      @media (max-width: 600px) { .container { padding: 18px 14px 32px; } .topbar { align-items: flex-start; } .brand { gap: 10px; } .brand-mark { flex: 0 0 42px; } .subtitle { max-width: 230px; line-height: 1.5; } .top-actions { flex-direction: column-reverse; align-items: flex-end; } .pill { white-space: nowrap; font-size: 0.7rem; padding: 7px 9px; } .panel-header { flex-wrap: wrap; padding: 15px; } .panel-body { padding: 14px; } .search { width: 100%; } .printer-grid { grid-template-columns: 1fr; } .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .stat { padding: 14px; } }',
            '    </style>',
            '  </head>',
            '  <body>',
            '    <div class="container">',
            '      <div class="topbar">',
            '        <div class="brand">',
            '          <div class="brand-mark">P</div>',
            '          <div class="title-wrap">',
            '            <h1>PaperCut Monitor</h1>',
            '            <div class="subtitle">Acompanhamento de toner e notificações</div>',
            '          </div>',
            '        </div>',
            '        <div class="top-actions">',
            '          <div class="pill" id="lastUpdated" role="status" aria-live="polite"><span class="status-dot"></span>Carregando dados...</div>',
            '          <button id="refreshButton" class="refresh-button" type="button" title="Atualizar agora" aria-label="Atualizar agora">↻</button>',
            '        </div>',
            '      </div>',
            '      <section class="stats">',
            '        <div class="stat"><div class="stat-label">Impressoras</div><div id="printers" class="stat-value">0</div></div>',
            '        <div class="stat"><div class="stat-label">Críticos</div><div id="lowToners" class="stat-value small">0</div></div>',
            '        <div class="stat"><div class="stat-label">Vazios</div><div id="emptyToners" class="stat-value small">0</div></div>',
            '        <div class="stat"><div class="stat-label">Pendentes</div><div id="pendingRequests" class="stat-value small">0</div></div>',
            '      </section>',
            '      <div class="panel-grid">',
            '        <section class="panel">',
            '          <div class="panel-header">',
            '            <h2 class="panel-title">Status das impressoras</h2>',
            '            <input id="searchPrinter" class="search" type="text" placeholder="Buscar impressora..." />',
            '          </div>',
            '          <div class="panel-body"><div id="printerGrid" class="printer-grid"><div class="empty-state">Carregando impressoras...</div></div></div>',
            '        </section>',
            '        <section class="panel">',
            '          <div class="panel-header"><h2 class="panel-title">Últimas notificações</h2><span class="panel-badge">E-mail</span></div>',
            '          <div class="panel-body"><div id="emailList" class="email-list"><div class="empty-state">Carregando notificações...</div></div></div>',
            '        </section>',
            '      </div>',
            '      <div class="panel-grid" style="margin-top: 20px;">',
            '        <section class="panel">',
            '          <div class="panel-header"><h2 class="panel-title">Erros recentes</h2></div>',
            '          <div class="panel-body"><div id="errorList" class="alert-list"><div class="empty-state">Carregando erros...</div></div></div>',
            '        </section>',
            '        <section class="panel">',
            '          <div class="panel-header"><h2 class="panel-title">Resumo de alertas</h2></div>',
            '          <div class="panel-body"><div id="alertSummary" class="alert-list"><div class="empty-state">Carregando alertas...</div></div></div>',
            '        </section>',
            '      </div>',
            '    </div>',
            '    <script>',
            '      const colorMap = { ciano: { label: "Ciano", color: "#22d3ee", bar: "linear-gradient(90deg, #0ea5e9, #22d3ee)" }, amarelo: { label: "Amarelo", color: "#facc15", bar: "linear-gradient(90deg, #eab308, #facc15)" }, preto: { label: "Preto", color: "#111827", bar: "linear-gradient(90deg, #020617, #374151)" }, magenta: { label: "Magenta", color: "#f472b6", bar: "linear-gradient(90deg, #ec4899, #f472b6)" }, default: { label: "Toner", color: "#8ea3bf", bar: "linear-gradient(90deg, #64748b, #94a3b8)" } };',
            '      let printerData = [];',
            '      const escapeHtml = function (value) { const element = document.createElement("span"); element.textContent = String(value ?? ""); return element.innerHTML; };',
            '      function normalizeColorName(value) { const raw = String(value ?? "").toLowerCase(); if (raw.includes("ciano")) return "ciano"; if (raw.includes("amarelo")) return "amarelo"; if (raw.includes("preto") || raw.includes("black")) return "preto"; if (raw.includes("magenta") || raw.includes("rosa")) return "magenta"; return "default"; }',
            '      function formatPercentage(value) { const n = Number(value ?? 0); if (n <= 0) return "<span class=\"tag tag-vazio\">Vazio</span>"; if (n <= 20) return "<span class=\"tag tag-critico\">Crítico</span>"; return "<span class=\"tag tag-ok\">Normal</span>"; }',
            '      function formatPrinterBadge(value) { const n = Number(value ?? 100); if (n <= 0) return "<span class=\"printer-badge badge-danger\">Vazio</span>"; if (n <= 20) return "<span class=\"printer-badge badge-warning\">Alerta</span>"; return "<span class=\"printer-badge badge-ok\">OK</span>"; }',
            '      function renderPrinterCards(items) { const grid = document.getElementById("printerGrid"); if (!items.length) { grid.innerHTML = "<div class=\"empty-state\">Nenhuma impressora encontrada.</div>"; return; } grid.innerHTML = items.map(function (printer) { const sorted = printer.toners.slice().sort(function (a, b) { return Number(a.currentPercentage ?? 0) - Number(b.currentPercentage ?? 0); }); const rows = sorted.length ? sorted.map(function (toner) { const cfg = colorMap[normalizeColorName(toner.color)] || colorMap.default; const pct = Math.max(0, Math.min(100, Number(toner.currentPercentage ?? 0))); return `<div class="toner-row"><div class="toner-label"><span class="toner-dot" style="--color:${cfg.color}"></span>${cfg.label}</div><div class="progress" role="progressbar" aria-label="${cfg.label}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%;--bar:${cfg.bar}"></span></div><div class="toner-value">${pct}%</div></div>`; }).join("") : "<div class=\"muted\">Sem dados de toner.</div>"; const worst = sorted.length ? sorted[0].currentPercentage : 100; return `<article class="printer-card"><div class="printer-top"><div class="printer-name">${escapeHtml(printer.name)}</div>${formatPrinterBadge(worst)}</div><div class="toner-list">${rows}</div></article>`; }).join(""); }',
            '      function renderEmails(items) { const list = document.getElementById("emailList"); if (!items.length) { list.innerHTML = "<div class=\"empty-state\">Nenhum e-mail de notificação registrado.</div>"; return; } list.innerHTML = items.slice(0, 6).map(function (email) { const date = new Date(email.receivedAt); const when = Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); return `<div class="email-item"><div class="row-head"><strong>${escapeHtml(email.subject || "Sem assunto")}</strong><span class="tag tag-info">${escapeHtml(email.status || "PROCESSADO")}</span></div><div class="muted" style="margin-top:8px">${when}</div></div>`; }).join(""); }',
            '      function renderErrors(items) { const list = document.getElementById("errorList"); if (!items.length) { list.innerHTML = "<div class=\"empty-state\">Nenhum erro recente.</div>"; return; } list.innerHTML = items.slice(0, 6).map(function (item) { const printer = item.printer && item.printer.name ? item.printer.name : "Impressora"; return `<div class="alert-item"><div class="row-head"><strong>${escapeHtml(printer)}</strong><span class="tag tag-vazio">Erro</span></div><div style="margin-top:8px">${escapeHtml(item.errorType || "Erro sem tipo")}</div><div class="muted" style="margin-top:6px">Fila: ${Number(item.queuedJobs ?? 0)}</div></div>`; }).join(""); }',
            '      function renderSummary(items) { const list = document.getElementById("alertSummary"); if (!items.length) { list.innerHTML = "<div class=\"empty-state\">Sem alertas ativos.</div>"; return; } list.innerHTML = items.slice(0, 5).map(function (item) { const printer = item.printer && item.printer.name ? item.printer.name : "Impressora"; return `<div class="alert-item"><div class="row-head"><strong>${escapeHtml(printer)}</strong>${formatPercentage(item.currentPercentage)}</div><div class="muted" style="margin-top:8px">${escapeHtml(item.color || "Toner")} · ${Number(item.currentPercentage ?? 0)}%</div></div>`; }).join(""); }',
            '      async function fetchJson(path) { const response = await fetch(path); if (!response.ok) throw new Error("HTTP " + response.status + " em " + path); return response.json(); }',
            '      function filterPrinters() { const query = document.getElementById("searchPrinter").value.trim().toLocaleLowerCase("pt-BR"); const filtered = query ? printerData.filter(function (printer) { return printer.name.toLocaleLowerCase("pt-BR").includes(query); }) : printerData; renderPrinterCards(filtered); }',
            '      async function loadDashboard() { const status = document.getElementById("lastUpdated"); const button = document.getElementById("refreshButton"); status.classList.remove("status-error"); status.innerHTML = "<span class=\"status-dot\"></span>Atualizando..."; button.disabled = true; try { const results = await Promise.allSettled([fetchJson("/api/dashboard"), fetchJson("/api/printers?limit=100"), fetchJson("/api/toners?limit=100"), fetchJson("/api/printer-errors?limit=10"), fetchJson("/api/emails?limit=6")]); const value = function (index, fallback) { return results[index].status === "fulfilled" ? results[index].value : fallback; }; const summary = value(0, {}); const printerResponse = value(1, { items: [] }); const tonerResponse = value(2, { items: [] }); const errorResponse = value(3, { items: [] }); const emailResponse = value(4, { items: [] }); document.getElementById("printers").textContent = summary.printers ?? 0; document.getElementById("lowToners").textContent = summary.lowToners ?? 0; document.getElementById("emptyToners").textContent = summary.emptyToners ?? 0; document.getElementById("pendingRequests").textContent = summary.pendingRequests ?? 0; const grouped = new Map(); for (const printer of printerResponse.items || []) grouped.set(printer.id, { id: printer.id, name: printer.name || "Impressora", toners: [] }); for (const toner of tonerResponse.items || []) { const printer = toner.printer || {}; const id = printer.id || printer.name || "unknown"; if (!grouped.has(id)) grouped.set(id, { id: id, name: printer.name || "Impressora", toners: [] }); grouped.get(id).toners.push({ color: toner.color, currentPercentage: toner.currentPercentage }); } printerData = Array.from(grouped.values()).sort(function (a, b) { const minA = a.toners.length ? Math.min.apply(null, a.toners.map(function (toner) { return Number(toner.currentPercentage ?? 100); })) : 100; const minB = b.toners.length ? Math.min.apply(null, b.toners.map(function (toner) { return Number(toner.currentPercentage ?? 100); })) : 100; return minA - minB || a.name.localeCompare(b.name, "pt-BR"); }); filterPrinters(); renderErrors(errorResponse.items || []); renderEmails(emailResponse.items || []); renderSummary((tonerResponse.items || []).filter(function (item) { return Number(item.currentPercentage ?? 0) <= 20; })); const failed = results.filter(function (result) { return result.status === "rejected"; }); if (failed.length) { status.classList.add("status-error"); status.innerHTML = "<span class=\"status-dot\"></span>Dados parciais"; } else { status.innerHTML = "<span class=\"status-dot\"></span>Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); } } catch (error) { status.classList.add("status-error"); status.innerHTML = "<span class=\"status-dot\"></span>Falha ao atualizar"; document.getElementById("printerGrid").innerHTML = "<div class=\"empty-state\">Não foi possível carregar as impressoras.</div>"; document.getElementById("emailList").innerHTML = "<div class=\"empty-state\">Não foi possível carregar as notificações.</div>"; document.getElementById("errorList").innerHTML = "<div class=\"empty-state\">Não foi possível carregar os erros.</div>"; document.getElementById("alertSummary").innerHTML = "<div class=\"empty-state\">Não foi possível carregar os alertas.</div>"; } finally { button.disabled = false; } }',
            '      document.getElementById("searchPrinter").addEventListener("input", filterPrinters);',
            '      document.getElementById("refreshButton").addEventListener("click", loadDashboard);',
            '      loadDashboard();',
            '      setInterval(loadDashboard, 30000);',
            '    </script>',
            '  </body>',
            '</html>',
            ''
        ].join('').replace(/\b(class|style|role|aria-[\w-]+)="([^"]*)"/g, "$1='$2'");
        response.send(html);
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", String)
], AppController.prototype, "getHello", null);
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], AppController.prototype, "getHealth", null);
__decorate([
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AppController.prototype, "getMonitorPage", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [app_service_1.AppService])
], AppController);
//# sourceMappingURL=app.controller.js.map