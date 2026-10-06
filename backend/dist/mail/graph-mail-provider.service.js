"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GraphMailProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GraphMailProvider = void 0;
const common_1 = require("@nestjs/common");
const identity_1 = require("@azure/identity");
const file_mail_provider_service_1 = require("./file-mail-provider.service");
const mail_provider_interface_1 = require("./mail-provider.interface");
let GraphMailProvider = GraphMailProvider_1 = class GraphMailProvider extends mail_provider_interface_1.MailProvider {
    logger = new common_1.Logger(GraphMailProvider_1.name);
    async getNewMessages() {
        if (!this.hasGraphConfiguration()) {
            this.logger.warn('Microsoft Graph não configurado. Usando mensagens locais de fixture.');
            return this.fallbackToLocalMessages();
        }
        try {
            const token = await this.getAccessToken();
            const mailbox = process.env.MICROSOFT_MAILBOX ?? 'me';
            const path = mailbox === 'me'
                ? '/me/messages?$select=id,subject,body,receivedDateTime&$top=50'
                : `/users/${encodeURIComponent(mailbox)}/messages?$select=id,subject,body,receivedDateTime&$top=50`;
            const response = await this.graphFetch(path, token);
            const messages = Array.isArray(response?.value) ? response.value : [];
            return messages.map((message) => ({
                id: String(message.id),
                subject: String(message.subject ?? '(sem assunto)'),
                body: this.normalizeBody(message.body?.content, message.body?.contentType),
                receivedAt: new Date(message.receivedDateTime ?? Date.now()),
            }));
        }
        catch (error) {
            this.logger.warn(`Falha ao consultar Microsoft Graph: ${error.message}`);
            throw error;
        }
    }
    async getMessage(id) {
        if (!this.hasGraphConfiguration()) {
            return this.fallbackToLocalMessages().then((messages) => {
                const match = messages.find((message) => message.id === id);
                if (!match) {
                    throw new Error(`Mail message ${id} not found`);
                }
                return match;
            });
        }
        try {
            const token = await this.getAccessToken();
            const mailbox = process.env.MICROSOFT_MAILBOX ?? 'me';
            const path = mailbox === 'me'
                ? `/me/messages/${encodeURIComponent(id)}`
                : `/users/${encodeURIComponent(mailbox)}/messages/${encodeURIComponent(id)}`;
            const message = await this.graphFetch(path, token);
            return {
                id: String(message.id),
                subject: String(message.subject ?? '(sem assunto)'),
                body: this.normalizeBody(message.body?.content, message.body?.contentType),
                receivedAt: new Date(message.receivedDateTime ?? Date.now()),
            };
        }
        catch (error) {
            this.logger.warn(`Falha ao consultar mensagem no Microsoft Graph; usando mensagens locais: ${error.message}`);
            return this.fallbackToLocalMessages().then((messages) => {
                const match = messages.find((message) => message.id === id);
                if (!match) {
                    throw new Error(`Mail message ${id} not found`);
                }
                return match;
            });
        }
    }
    hasGraphConfiguration() {
        return Boolean(process.env.MICROSOFT_TENANT_ID &&
            process.env.MICROSOFT_CLIENT_ID &&
            process.env.MICROSOFT_CLIENT_SECRET &&
            process.env.MICROSOFT_MAILBOX);
    }
    async getAccessToken() {
        const tenantId = process.env.MICROSOFT_TENANT_ID;
        const clientId = process.env.MICROSOFT_CLIENT_ID;
        const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
        if (!tenantId || !clientId || !clientSecret) {
            throw new Error('Microsoft Graph não configurado. Defina MICROSOFT_TENANT_ID, MICROSOFT_CLIENT_ID e MICROSOFT_CLIENT_SECRET.');
        }
        const credential = new identity_1.ClientSecretCredential(tenantId, clientId, clientSecret);
        const token = await credential.getToken('https://graph.microsoft.com/.default');
        return token.token;
    }
    async graphFetch(path, token) {
        const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            },
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Graph request failed (${response.status}): ${errorText}`);
        }
        return (await response.json());
    }
    normalizeBody(content, contentType) {
        if (!content) {
            return '';
        }
        const normalized = contentType?.toLowerCase() === 'html' ? this.stripHtml(content) : content;
        return normalized.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
    }
    stripHtml(value) {
        return value.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/gi, ' ');
    }
    async fallbackToLocalMessages() {
        return new file_mail_provider_service_1.FileMailProvider().getNewMessages();
    }
};
exports.GraphMailProvider = GraphMailProvider;
exports.GraphMailProvider = GraphMailProvider = GraphMailProvider_1 = __decorate([
    (0, common_1.Injectable)()
], GraphMailProvider);
//# sourceMappingURL=graph-mail-provider.service.js.map