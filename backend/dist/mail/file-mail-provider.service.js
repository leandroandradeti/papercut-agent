"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var FileMailProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileMailProvider = exports.FILE_MAIL_PROVIDER = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path = __importStar(require("path"));
const mail_provider_interface_1 = require("./mail-provider.interface");
exports.FILE_MAIL_PROVIDER = 'FILE_MAIL_PROVIDER';
let FileMailProvider = FileMailProvider_1 = class FileMailProvider extends mail_provider_interface_1.MailProvider {
    logger = new common_1.Logger(FileMailProvider_1.name);
    async getNewMessages() {
        const fixtureDirectory = path.join(process.cwd(), 'test', 'fixtures');
        let files = [];
        try {
            files = (await fs_1.promises.readdir(fixtureDirectory))
                .filter((file) => /\.(txt|html)$/i.test(file))
                .filter((file) => /^papercut-/i.test(file));
        }
        catch (error) {
            this.logger.warn('Nenhum fixture de e-mail encontrado. Usando lista vazia para desenvolvimento.');
            return [];
        }
        const messages = await Promise.all(files.map(async (fileName) => {
            const fullPath = path.join(fixtureDirectory, fileName);
            const content = await fs_1.promises.readFile(fullPath, 'utf8');
            const subject = this.extractSubject(content, fileName);
            return {
                id: fileName,
                subject,
                body: this.normalizeBody(content),
                receivedAt: new Date(),
            };
        }));
        return messages.sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime());
    }
    async getMessage(id) {
        const messages = await this.getNewMessages();
        const match = messages.find((message) => message.id === id);
        if (!match) {
            throw new Error(`Mail fixture ${id} not found`);
        }
        return match;
    }
    extractSubject(content, fileName) {
        const subjectMatch = content.match(/Subject:\s*([^\n]+)/i);
        if (subjectMatch?.[1]) {
            return subjectMatch[1].trim();
        }
        return fileName.replace(/\.(txt|html)$/i, '').replace(/[-_]/g, ' ');
    }
    normalizeBody(content) {
        const withoutHtml = content.replace(/<[^>]*>/g, '\n');
        const cleaned = withoutHtml.replace(/&nbsp;/gi, ' ');
        return cleaned.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
    }
};
exports.FileMailProvider = FileMailProvider;
exports.FileMailProvider = FileMailProvider = FileMailProvider_1 = __decorate([
    (0, common_1.Injectable)()
], FileMailProvider);
//# sourceMappingURL=file-mail-provider.service.js.map