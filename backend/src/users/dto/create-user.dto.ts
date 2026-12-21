import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Ali Vali', description: 'Foydalanuvchi to\'siqi' })
  @IsString({ message: "To'siqi matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'To\'siqi kiritilishi shart' })
  fullName!: string;

  @ApiProperty({ example: 'avali', description: 'Logini (unique)' })
  @IsString({ message: "Login matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Login kiritilishi shart' })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Login may be alphanumerik yoki _' })
  username!: string;

  @ApiProperty({ example: 'Parol123!', description: 'Xodim paroli' })
  @IsString({ message: "Parol matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Parol kiritilishi shart' })
  password!: string;

  @ApiProperty({ example: 'OWNER', enum: ['SUPER_ADMIN', 'OWNER', 'MANAGER', 'CASHIER', 'STOREKEEPER'], description: 'Ro\'l' })
  @IsString({ message: "Ro'l matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Ro\'l kiritilishi shart' })
  role!: string;
}
