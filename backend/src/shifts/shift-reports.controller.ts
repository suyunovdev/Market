import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type CurrentUserPayload } from '../common/decorators/index.js';
import { Role } from '../generated/prisma/client.js';
import { ShiftReportDto } from './dto/shift-report.dto.js';
import { ShiftReportsService } from './shift-reports.service.js';

@ApiTags('Shifts')
@ApiBearerAuth()
@Controller('shifts')
export class ShiftReportsController {
  constructor(private readonly shiftReportsService: ShiftReportsService) {}

  @Get(':id/report')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: "Smena hisoboti (kassir — faqat o'ziniki)" })
  @ApiResponse({ status: 200, type: ShiftReportDto })
  @ApiResponse({ status: 403, description: "Ruxsat yo'q" })
  @ApiResponse({ status: 404, description: 'Smena topilmadi' })
  async getReport(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) shiftId: number,
  ): Promise<ShiftReportDto> {
    return this.shiftReportsService.getReport(user, shiftId);
  }
}
