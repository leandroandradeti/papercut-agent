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
exports.DashboardController = void 0;
const common_1 = require("@nestjs/common");
const dashboard_service_1 = require("./dashboard.service");
let DashboardController = class DashboardController {
    dashboardService;
    constructor(dashboardService) {
        this.dashboardService = dashboardService;
    }
    getDashboard() {
        return this.dashboardService.getDashboardSummary();
    }
    getPrinters(page = '1', limit = '20') {
        return this.dashboardService.getPrinters(Number(page), Number(limit));
    }
    getPrinterById(id) {
        return this.dashboardService.getPrinterById(id);
    }
    getToners(page = '1', limit = '20') {
        return this.dashboardService.getToners(Number(page), Number(limit));
    }
    getLowToners(page = '1', limit = '20') {
        return this.dashboardService.getLowToners(Number(page), Number(limit));
    }
    getEmptyToners(page = '1', limit = '20') {
        return this.dashboardService.getEmptyToners(Number(page), Number(limit));
    }
    getPrinterErrors(page = '1', limit = '20') {
        return this.dashboardService.getPrinterErrors(Number(page), Number(limit));
    }
    getReplenishmentRequests(page = '1', limit = '20') {
        return this.dashboardService.getReplenishmentRequests(Number(page), Number(limit));
    }
    getPendingReplenishmentRequests() {
        return this.dashboardService.getPendingReplenishmentRequests();
    }
    sendReplenishmentRequest(id) {
        return this.dashboardService.sendRequest(id);
    }
    resolveReplenishmentRequest(id) {
        return this.dashboardService.resolveRequest(id);
    }
    getEmails(page = '1', limit = '20') {
        return this.dashboardService.getEmails(Number(page), Number(limit));
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('printers'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getPrinters", null);
__decorate([
    (0, common_1.Get)('printers/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getPrinterById", null);
__decorate([
    (0, common_1.Get)('toners'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getToners", null);
__decorate([
    (0, common_1.Get)('toners/low'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getLowToners", null);
__decorate([
    (0, common_1.Get)('toners/empty'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getEmptyToners", null);
__decorate([
    (0, common_1.Get)('printer-errors'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getPrinterErrors", null);
__decorate([
    (0, common_1.Get)('replenishment-requests'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getReplenishmentRequests", null);
__decorate([
    (0, common_1.Get)('replenishment-requests/pending'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getPendingReplenishmentRequests", null);
__decorate([
    (0, common_1.Post)('replenishment-requests/:id/send'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "sendReplenishmentRequest", null);
__decorate([
    (0, common_1.Patch)('replenishment-requests/:id/resolve'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "resolveReplenishmentRequest", null);
__decorate([
    (0, common_1.Get)('emails'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getEmails", null);
exports.DashboardController = DashboardController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [dashboard_service_1.DashboardService])
], DashboardController);
//# sourceMappingURL=dashboard.controller.js.map