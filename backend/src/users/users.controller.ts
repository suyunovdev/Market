import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/index.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { Role } from '../generated/prisma/client.js';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @ApiOperation({ summary: 'Faol xodimlar ro‘yxati' })
  @ApiBearerAuth()
  findAll(): Promise<any[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta xodim ma’lumoti' })
  @ApiBearerAuth()
  findOne(@Param('id') id: number): Promise<any> {
    return this.usersService.findOne(Number(id));
  }

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.OWNER)
  @ApiOperation({ summary: 'Yangi xodim qo‘shish' })
  @ApiBearerAuth()
  create(@Body() dto: CreateUserDto): Promise<any> {
    return this.usersService.create(dto);
  }

  @Put(':id')
  @Roles(Role.SUPER_ADMIN, Role.OWNER)
  @ApiOperation({ summary: 'Xodim ma’lumotini yangilash' })
  @ApiBearerAuth()
  update(@Param('id') id: number, @Body() dto: UpdateUserDto): Promise<any> {
    return this.usersService.update(Number(id), dto);
  }
}
