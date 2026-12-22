import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { BranchesService } from './branches.service.js';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto.js';

/** Filiallar (T-17) — api.md 4.4 */
@ApiTags('Branches')
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  /** GET /api/branches?includeInactive=true */
  @Get()
  findAll(@Query('includeInactive') includeInactive?: string) {
    const all = includeInactive === 'true' || includeInactive === '1';
    return this.branchesService.findAll(all);
  }

  /** GET /api/branches/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.branchesService.findOne(id);
  }

  /** POST /api/branches */
  @Post()
  @Roles('OWNER')
  create(@Body() dto: CreateBranchDto) {
    return this.branchesService.create(dto);
  }

  /** PATCH /api/branches/:id */
  @Patch(':id')
  @Roles('OWNER')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBranchDto) {
    return this.branchesService.update(id, dto);
  }
}
