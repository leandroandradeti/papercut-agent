"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const papercut_service_1 = require("./papercut/papercut.service");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { cors: true });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));
    app.enableCors({
        origin: true,
        credentials: true,
    });
    const port = Number(process.env.PORT ?? 3000);
    const host = process.env.PAPERCUT_HOST;
    if (host) {
        await app.listen(port, host);
    }
    else {
        await app.listen(port);
    }
    app.get(papercut_service_1.PaperCutService).startPolling();
}
bootstrap();
//# sourceMappingURL=main.js.map