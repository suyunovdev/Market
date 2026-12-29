import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import {
  CreateUserDto,
  ListUsersQueryDto,
  ResetPasswordDto,
  UpdateUserDto,
  UserDto,
  UsersPaginatedResponseDto,
} from './dto/index.js';
import { UsersService } from './users.service.js';
import type { StaffUserContext } from './users.types.js';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Xodimlar ro\'yxati' })
  @ApiResponse({ status: 200, type: UsersPaginatedResponseDto })
  async findAll(
    @CurrentUser() user: StaffUserContext,
    @Query() query: ListUsersQueryDto,
  ): Promise<UsersPaginatedResponseDto> {
    return this.usersService.findAll(user, query);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi xodim qo\'shish' })
  @ApiResponse({ status: 201, type: UserDto })
  @ApiResponse({ status: 403, description: 'Ruxsat yo\'q' })
  @ApiResponse({ status: 409, description: 'Telefon band (PHONE_TAKEN)' })
  async create(
    @CurrentUser() user: StaffUserContext,
    @Body() dto: CreateUserDto,
  ): Promise<UserDto> {
    return this.usersService.create(user, dto);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Xodim ma\'lumotlari' })
  @ApiResponse({ status: 200, type: UserDto })
  @ApiResponse({ status: 404, description: 'Xodim topilmadi' })
  async findOne(
    @CurrentUser() user: StaffUserContext,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserDto> {
    return this.usersService.findOne(user, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Xodimni tahrirlash' })
  @ApiResponse({ status: 200, type: UserDto })
  async update(
    @CurrentUser() user: StaffUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ): Promise<UserDto> {
    return this.usersService.update(user, id, dto);
  }

  @Post(':id/block')
  @Roles(Role.OWNER, Role.MANAGER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xodimni bloklash (barcha sessiyalar yopiladi)' })
  @ApiResponse({ status: 200, type: UserDto })
  async block(
    @CurrentUser() user: StaffUserContext,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserDto> {
    return this.usersService.block(user, id);
  }

  @Post(':id/unblock')
  @Roles(Role.OWNER, Role.MANAGER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xodimni blokdan chiqarish' })
  @ApiResponse({ status: 200, type: UserDto })
  async unblock(
    @CurrentUser() user: StaffUserContext,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserDto> {
    return this.usersService.unblock(user, id);
  }

  @Post(':id/reset-password')
  @Roles(Role.OWNER, Role.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Xodim parolini tiklash (sessiyalar yopiladi)' })
  @ApiResponse({ status: 204, description: 'Parol tiklandi' })
  async resetPassword(
    @CurrentUser() user: StaffUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResetPasswordDto,
  ): Promise<void> {
    await this.usersService.resetPassword(user, id, dto);
  }
}
