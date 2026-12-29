import {
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { PaginationQueryDto } from '../common/pagination-query.dto';

@Controller()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  getDashboard() {
    return this.dashboardService.getDashboardSummary();
  }

  @Get('assets')
  getAssets(@Query() query: PaginationQueryDto) {
    return this.dashboardService.getAssets(query.page, query.limit);
  }

  @Get('assets/:id')
  getAssetById(@Param('id') id: string) {
    return this.dashboardService.getAssetById(id);
  }

  @Get('supplies')
  getSupplies(@Query() query: PaginationQueryDto) {
    return this.dashboardService.getSupplies(query.page, query.limit);
  }

  @Get('supplies/low')
  getLowSupplies(@Query() query: PaginationQueryDto) {
    return this.dashboardService.getLowSupplies(query.page, query.limit);
  }

  @Get('supplies/empty')
  getEmptySupplies(@Query() query: PaginationQueryDto) {
    return this.dashboardService.getEmptySupplies(query.page, query.limit);
  }

  @Get('asset-incidents')
  getAssetIncidents(
    @Query() query: PaginationQueryDto,
  ) {
    return this.dashboardService.getAssetIncidents(query.page, query.limit);
  }

  @Get('restock-requests')
  getRestockRequests(
    @Query() query: PaginationQueryDto,
  ) {
    return this.dashboardService.getRestockRequests(query.page, query.limit);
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
    @Query() query: PaginationQueryDto,
  ) {
    return this.dashboardService.getNotifications(query.page, query.limit);
  }
}
