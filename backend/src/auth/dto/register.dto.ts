import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Baraka market', description: "Do'kon nomi (2–60 belgi)" })
  @IsString({ message: "Do'kon nomi matn bo'lishi kerak" })
  @Length(2, 60, { message: "Do'kon nomi 2–60 belgi bo'lishi kerak" })
  storeName!: string;

  @ApiProperty({ example: 'Aziz Karimov', description: 'Ega ismi' })
  @IsString({ message: "Ism matn bo'lishi kerak" })
  @Length(2, 100, { message: "Ism 2–100 belgi bo'lishi kerak" })
  fullName!: string;

  @ApiProperty({ example: '+998901234567', description: 'Telefon raqam (login ham shu)' })
  @IsString({ message: "Telefon matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Telefon kiritilishi shart' })
  @MaxLength(30, { message: "Telefon juda uzun" })
  phone!: string;

  @ApiProperty({ example: 'Parol123!', description: "Parol (kamida 8 belgi)" })
  @IsString({ message: "Parol matn bo'lishi kerak" })
  @MinLength(8, { message: "Parol kamida 8 belgi bo'lishi kerak" })
  @MaxLength(100, { message: "Parol juda uzun" })
  password!: string;
}
