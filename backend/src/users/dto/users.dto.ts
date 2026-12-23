import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Role } from '../../generated/prisma/client.js';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class BranchRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class UserDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Aliyev Jasur' })
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  phone!: string;

  @ApiProperty({ enum: Role, example: Role.CASHIER })
  role!: Role;

  @ApiPropertyOptional({ type: BranchRefDto, nullable: true })
  branch!: BranchRefDto | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: true })
  mustChangePassword!: boolean;

  @ApiPropertyOptional({ nullable: true, example: null })
  lastLoginAt!: string | null;

  @ApiProperty({ example: '2026-12-24T05:00:00.000Z' })
  createdAt!: string;
}

export class ListUsersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'Jasur', description: 'Ism yoki telefon bo\'yicha qidiruv' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: Role })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  isActive?: boolean;
}

export class CreateUserDto {
  @ApiProperty({ example: 'Aliyev Jasur' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Ism-familiya majburiy' })
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Telefon raqami majburiy' })
  phone!: string;

  @ApiProperty({ example: 'Sinov1234', description: 'Kamida 8 belgi' })
  @IsString()
  @MinLength(8, { message: 'Parol kamida 8 belgidan iborat bo\'lishi kerak' })
  @MaxLength(100)
  password!: string;

  @ApiProperty({ enum: Role, example: Role.CASHIER })
  @IsEnum(Role, { message: 'Rol noto\'g\'ri' })
  role!: Role;

  @ApiPropertyOptional({ example: 1, description: 'CASHIER va STOREKEEPER uchun majburiy' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Aliyev Jasurbek' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName?: string;

  @ApiPropertyOptional({ enum: Role })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ nullable: true, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number | null;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'YangiParol123', description: 'Kamida 8 belgi' })
  @IsString()
  @MinLength(8, { message: 'Parol kamida 8 belgidan iborat bo\'lishi kerak' })
  @MaxLength(100)
  newPassword!: string;
}

export class UsersPaginatedResponseDto {
  @ApiProperty({ type: [UserDto] })
  items!: UserDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  pageSize!: number;
}
