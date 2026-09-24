import {
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  getDashboard() {
    return this.dashboardService.getDashboardSummary();
  }

  @Get('printers')
  getPrinters(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getPrinters(Number(page), Number(limit));
  }

  @Get('printers/:id')
  getPrinterById(@Param('id') id: string) {
    return this.dashboardService.getPrinterById(id);
  }

  @Get('toners')
  getToners(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getToners(Number(page), Number(limit));
  }

  @Get('toners/low')
  getLowToners(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getLowToners(Number(page), Number(limit));
  }

  @Get('toners/empty')
  getEmptyToners(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getEmptyToners(Number(page), Number(limit));
  }

  @Get('printer-errors')
  getPrinterErrors(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getPrinterErrors(Number(page), Number(limit));
  }

  @Get('replenishment-requests')
  getReplenishmentRequests(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getReplenishmentRequests(Number(page), Number(limit));
  }

  @Get('replenishment-requests/pending')
  getPendingReplenishmentRequests() {
    return this.dashboardService.getPendingReplenishmentRequests();
  }

  @Post('replenishment-requests/:id/send')
  sendReplenishmentRequest(@Param('id') id: string) {
    return this.dashboardService.sendRequest(id);
  }

  @Patch('replenishment-requests/:id/resolve')
  resolveReplenishmentRequest(@Param('id') id: string) {
    return this.dashboardService.resolveRequest(id);
  }

  @Get('emails')
  getEmails(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getEmails(Number(page), Number(limit));
  }
}
