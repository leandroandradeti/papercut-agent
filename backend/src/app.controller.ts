import { Controller, Get, Redirect } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Redirect('/api/monitor')
  getHello(): void {
    this.appService.getHello();
  }

  @Get('health')
  getHealth(): { status: string; service: string } {
    return { status: 'ok', service: 'DemoField Operations Monitor API' };
  }
}
