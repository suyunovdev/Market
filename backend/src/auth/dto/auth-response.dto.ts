import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client.js';

export class MeDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Aziz Karimov' })
  fullName!: string;

  @ApiProperty({ example: 'owner', description: "T-11 da telefon raqamiga almashadi" })
  username!: string;

  @ApiProperty({ example: 'OWNER', enum: Role, enumName: 'Role' })
  role!: Role;

  @ApiProperty({ example: false })
  mustChangePassword!: boolean;
}

export class LoginResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ type: MeDto })
  user!: MeDto;
}

export class RefreshResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;
}
