"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MockMailProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockMailProvider = void 0;
const common_1 = require("@nestjs/common");
let MockMailProvider = MockMailProvider_1 = class MockMailProvider {
    logger = new common_1.Logger(MockMailProvider_1.name);
    async getNewMessages() {
        this.logger.log('Using mock mail provider for local development');
        return [
            {
                id: 'mail-001',
                receivedAt: new Date('2026-09-23T08:00:00Z'),
                subject: 'PaperCut MF Notificação',
                body: `As
impressoras listadas abaixo estão com toner baixo:

Impressoras com toner baixo (novo)

==================================

nbs08\\Printer SHIP P1 Ciano: 5%

Impressoras com toner baixo (notificada anteriormente)

======================================================

nbs08\\Printer SHIP P2 Ciano: 3%

nbs08\\Printer P1 Preto: 1%

nbs08\\Printer REC Amarelo: 1%

nbs08\\Printer ADM Ciano: 1%

nbs08\\Printer HR Magenta: 1% Amarelo: 1%`,
            },
            {
                id: 'mail-002',
                receivedAt: new Date('2026-09-23T09:00:00Z'),
                subject: 'Notificação interna',
                body: 'ignorada',
            },
            {
                id: 'mail-003',
                receivedAt: new Date('2026-09-23T10:00:00Z'),
                subject: 'PaperCut MF Notificação',
                body: `Foi detetado um erro na impressora às 23 de set. de 2026 11:00:00:

Impressora: nbs08\\HP DesignJet T525 (Plotter PROD)

Localização:

Tipo de erro: Dispositivo está fora do ar

Trabalhos na fila: 5`,
            },
        ];
    }
    async getMessage(id) {
        const message = (await this.getNewMessages()).find((item) => item.id === id);
        if (!message) {
            throw new Error(`Mail message ${id} not found`);
        }
        return message;
    }
};
exports.MockMailProvider = MockMailProvider;
exports.MockMailProvider = MockMailProvider = MockMailProvider_1 = __decorate([
    (0, common_1.Injectable)()
], MockMailProvider);
//# sourceMappingURL=mock-mail-provider.service.js.map