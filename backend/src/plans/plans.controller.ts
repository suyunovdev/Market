import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Public, Roles } from '../common/decorators/index.js';
import { PlanLimitsService } from './plan-limits.service.js';
import { PlanInfoDto, StorePlanDto } from './dto/plan.dto.js';

@ApiTags('Plans')
@Controller()
export class PlansController {
  constructor(private readonly planLimitsService: PlanLimitsService) {}

  @Public()
  @Get('plans')
  @ApiOperation({ summary: 'Mavjud tariflar va ularning limitlari (ochiq)' })
  @ApiResponse({
    status: 200,
    description: "Tariflar ro'yxati",
    type: [PlanInfoDto],
  })
  listPlans(): PlanInfoDto[] {
    return this.planLimitsService.listPlans();
  }

  @Get('store/plan')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Joriy do'kon tarifi, limitlari va foydalanish ko'rsatkichi" })
  @ApiResponse({
    status: 200,
    description: "Do'kon tarif ma'lumotlari (kontrakt)",
    type: StorePlanDto,
  })
  @ApiResponse({ status: 401, description: "Avtorizatsiyadan o'tilmagan" })
  @ApiResponse({ status: 403, description: "Ruxsat yo'q" })
  async getStorePlan(): Promise<StorePlanDto> {
    // T-13 da CurrentUserPayload ga storeId qo'shilgach, bu yerdan user.storeId uzatiladi.
    return this.planLimitsService.getStorePlan(0);
  }
}
