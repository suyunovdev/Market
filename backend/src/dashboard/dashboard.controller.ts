import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import { DashboardQueryDto, DashboardResponseDto } from './dto/index.js';
import { DashboardService } from './dashboard.service.js';
import type { DashboardUserContext } from './dashboard.types.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Bosh sahifa uchun umumiy ko\'rsatkichlar (T-61)' })
  @ApiResponse({ status: 200, type: DashboardResponseDto })
  async getDashboard(
    @CurrentUser() user: DashboardUserContext,
    @Query() query: DashboardQueryDto,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(user, query.branchId);
  }
}
