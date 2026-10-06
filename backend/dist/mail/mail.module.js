"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailModule = void 0;
const common_1 = require("@nestjs/common");
const file_mail_provider_service_1 = require("./file-mail-provider.service");
const graph_mail_provider_service_1 = require("./graph-mail-provider.service");
const mail_provider_interface_1 = require("./mail-provider.interface");
let MailModule = class MailModule {
};
exports.MailModule = MailModule;
exports.MailModule = MailModule = __decorate([
    (0, common_1.Module)({
        providers: [
            file_mail_provider_service_1.FileMailProvider,
            graph_mail_provider_service_1.GraphMailProvider,
            { provide: mail_provider_interface_1.MAIL_PROVIDER, useClass: graph_mail_provider_service_1.GraphMailProvider },
            { provide: mail_provider_interface_1.MailProvider, useClass: graph_mail_provider_service_1.GraphMailProvider },
        ],
        exports: [mail_provider_interface_1.MailProvider, file_mail_provider_service_1.FileMailProvider, graph_mail_provider_service_1.GraphMailProvider, mail_provider_interface_1.MAIL_PROVIDER],
    })
], MailModule);
//# sourceMappingURL=mail.module.js.map