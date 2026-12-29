import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../common/decorators/index.js';
import { RegisterDto, RegisterResponseDto } from './dto/register.dto.js';
import { RegisterService } from './register.service.js';

@ApiTags('Auth')
@Controller('auth')
export class RegisterController {
  constructor(private readonly registerService: RegisterService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Yangi do'kon ochish (ro'yxatdan o'tish)" })
  @ApiResponse({
    status: 201,
    description: "Do'kon, asosiy filial, ega va 5 ta xarajat toifasi yaratildi (14 kunlik sinov)",
    type: RegisterResponseDto,
  })
  @ApiResponse({ status: 400, description: "Ma'lumotlar noto'g'ri" })
  @ApiResponse({ status: 409, description: 'Bu telefon raqami band (PHONE_TAKEN)' })
  @ApiResponse({ status: 429, description: "Juda ko'p urinish (limit: soatiga 3 ta)" })
  async register(@Body() dto: RegisterDto): Promise<RegisterResponseDto> {
    return this.registerService.register(dto);
  }
}
