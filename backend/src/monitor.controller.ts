import { Controller, Get, Res } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Response } from 'express';

@Controller()
export class MonitorController {
  @Get('monitor')
  getMonitorPage(@Res() response: Response) {
    response.type('html');
    response.send(readFileSync(join(__dirname, 'monitor.html'), 'utf8'));
  }
}