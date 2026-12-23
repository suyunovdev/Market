import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** POST /api/branches — yangi filial. */
export class CreateBranchDto {
  @IsString()
  @IsNotEmpty({ message: 'Filial nomi bo\'sh bo\'lmasin' })
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;
}

/** PATCH /api/branches/:id — filialni tahrirlash yoki faolsizlantirish. */
export class UpdateBranchDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Filial nomi bo\'sh bo\'lmasin' })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
