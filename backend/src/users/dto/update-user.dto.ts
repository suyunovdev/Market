import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Ali Vali', description: 'Foydalanuvchi to\'siqi' })
  @IsOptional()
  @IsString({ message: "To'siqi matn bo'lishi kerak" })
  fullName?: string;

  @ApiPropertyOptional({ example: 'avali', description: 'Logini (unique)' })
  @IsOptional()
  @IsString({ message: "Login matn bo'lishi kerak" })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Login may be alphanumerik yoki _' })
  username?: string;

  @ApiPropertyOptional({ example: 'Parol123!', description: 'Yangi xodim paroli' })
  @IsOptional()
  @IsString({ message: "Parol matn bo'lishi kerak" })
  password?: string;

  @ApiPropertyOptional({ example: 'OWNER', enum: ['SUPER_ADMIN', 'OWNER', 'MANAGER', 'CASHIER', 'STOREKEEPER'], description: 'Ro\'l' })
  @IsOptional()
  @IsString({ message: "Ro'l matn bo'lishi kerak" })
  role?: string;
}
