import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  Roles,
  type CurrentUserPayload,
} from '../common/decorators/index.js';
import { ApiPaginatedResponse, type Paginated } from '../common/dto/pagination.dto.js';
import { Role } from '../generated/prisma/client.js';
import {
  CloseShiftDto,
  GetCurrentShiftQueryDto,
  ListShiftsQueryDto,
  OpenShiftDto,
  ShiftDto,
} from './dto/index.js';
import { ShiftsService } from './shifts.service.js';

@ApiTags('Shifts')
@ApiBearerAuth()
@Controller('shifts')
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Get('current')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Joriy ochiq smena (yoki null)' })
  @ApiResponse({ status: 200, description: 'Ochiq smena yoki null', type: ShiftDto })
  async getCurrent(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: GetCurrentShiftQueryDto,
  ): Promise<ShiftDto | null> {
    return this.shiftsService.getCurrent(user, query.branchId);
  }

  @Post('open')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi kassa smenasini ochish' })
  @ApiResponse({ status: 201, description: 'Smena ochildi', type: ShiftDto })
  @ApiResponse({ status: 409, description: 'Kassirda ochiq smena allaqachon bor' })
  @ApiResponse({ status: 403, description: 'Boshqa filialga ruxsat yoq' })
  async open(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: OpenShiftDto,
  ): Promise<ShiftDto> {
    return this.shiftsService.open(user, dto);
  }

  @Post(':id/close')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ochiq smenani yopish va naqdni solishtirish' })
  @ApiResponse({ status: 200, description: 'Smena yopildi', type: ShiftDto })
  @ApiResponse({ status: 403, description: 'Boshqa kassir smenasini yopishga ruxsat yoq' })
  @ApiResponse({ status: 404, description: 'Smena topilmadi' })
  async close(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CloseShiftDto,
  ): Promise<ShiftDto> {
    return this.shiftsService.close(user, id, dto);
  }

  @Get()
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Smenalar royxati (kassir — faqat oziniki)' })
  @ApiPaginatedResponse(ShiftDto)
  async list(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: ListShiftsQueryDto,
  ): Promise<Paginated<ShiftDto>> {
    return this.shiftsService.list(user, query);
  }
}
