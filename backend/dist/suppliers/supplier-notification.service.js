"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierNotificationService = void 0;
const common_1 = require("@nestjs/common");
let SupplierNotificationService = class SupplierNotificationService {
    buildMessageForRequest(items) {
        const body = items
            .map((item) => `Impressora: ${item.printerName}\nToner: ${item.tonerColor}\nNível: ${item.percentage}%\n`)
            .join('\n');
        return `Assunto: Solicitação de reposição de toner - PaperCut\n\nPrezados,\n\nIdentificamos os seguintes toners esgotados:\n\n${body}\nSolicitamos a reposição dos itens acima.\n\nAtenciosamente,\nTI`;
    }
};
exports.SupplierNotificationService = SupplierNotificationService;
exports.SupplierNotificationService = SupplierNotificationService = __decorate([
    (0, common_1.Injectable)()
], SupplierNotificationService);
//# sourceMappingURL=supplier-notification.service.js.map