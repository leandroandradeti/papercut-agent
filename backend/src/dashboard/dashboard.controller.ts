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

  @Get('assets')
  getAssets(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getAssets(Number(page), Number(limit));
  }

  @Get('assets/:id')
  getAssetById(@Param('id') id: string) {
    return this.dashboardService.getAssetById(id);
  }

  @Get('supplies')
  getSupplies(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getSupplies(Number(page), Number(limit));
  }

  @Get('supplies/low')
  getLowSupplies(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getLowSupplies(Number(page), Number(limit));
  }

  @Get('supplies/empty')
  getEmptySupplies(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.dashboardService.getEmptySupplies(Number(page), Number(limit));
  }

  @Get('asset-incidents')
  getAssetIncidents(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.dashboardService.getAssetIncidents(Number(page), Number(limit));
  }

  @Get('restock-requests')
  getRestockRequests(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.dashboardService.getRestockRequests(Number(page), Number(limit));
  }

  @Get('restock-requests/pending')
  getPendingRestockRequests() {
    return this.dashboardService.getPendingRestockRequests();
  }

  @Post('restock-requests/:id/send')
  sendRestockRequest(@Param('id') id: string) {
    return this.dashboardService.sendRequest(id);
  }

  @Patch('restock-requests/:id/resolve')
  resolveRestockRequest(@Param('id') id: string) {
    return this.dashboardService.resolveRequest(id);
  }

  @Get('notifications')
  getNotifications(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.dashboardService.getNotifications(Number(page), Number(limit));
  }
}
