import { ApiProperty } from '@nestjs/swagger';
import { PLAN_CODES, type PlanCode, type PlanFeatures, type PlanInfo, type PlanLimits } from '../plans.js';

export class PlanLimitsDto implements PlanLimits {
  @ApiProperty({ example: 1, description: 'Faol filiallar limiti' })
  branches!: number;

  @ApiProperty({ example: 2, description: 'Faol xodimlar limiti (ega bilan)' })
  users!: number;

  @ApiProperty({ example: 200, description: 'Faol tovarlar limiti' })
  products!: number;
}

export class PlanFeaturesDto implements PlanFeatures {
  @ApiProperty({ example: false, description: 'Onlayn vitrina va Telegram buyurtma' })
  onlineOrders!: boolean;

  @ApiProperty({ example: false, description: 'Excel orqali tovar import qilish' })
  import!: boolean;
}

export class PlanUsageDto implements PlanLimits {
  @ApiProperty({ example: 1, description: 'Hozirgi faol filiallar soni' })
  branches!: number;

  @ApiProperty({ example: 2, description: 'Hozirgi faol xodimlar soni' })
  users!: number;

  @ApiProperty({ example: 20, description: 'Hozirgi faol tovarlar soni' })
  products!: number;
}

export class PlanInfoDto implements PlanInfo {
  @ApiProperty({ enum: PLAN_CODES, example: 'STANDARD' })
  code!: PlanCode;

  @ApiProperty({ example: 'Standart' })
  name!: string;

  @ApiProperty({ example: 149000, description: "Oylik narx (so'm)" })
  monthlyPrice!: number;

  @ApiProperty({ type: () => PlanLimitsDto })
  limits!: PlanLimitsDto;

  @ApiProperty({ type: () => PlanFeaturesDto })
  features!: PlanFeaturesDto;
}

export class StorePlanDto {
  @ApiProperty({ enum: PLAN_CODES, example: 'STANDARD' })
  plan!: PlanCode;

  @ApiProperty({ enum: PLAN_CODES, example: 'STANDARD' })
  effectivePlan!: PlanCode;

  @ApiProperty({ type: String, nullable: true, example: '2027-01-11T00:00:00.000Z' })
  planExpiresAt!: string | null;

  @ApiProperty({ example: true, description: "Do'kon sinov muddatidami" })
  isTrial!: boolean;

  @ApiProperty({ type: () => PlanLimitsDto })
  limits!: PlanLimitsDto;

  @ApiProperty({ type: () => PlanFeaturesDto })
  features!: PlanFeaturesDto;

  @ApiProperty({ type: () => PlanUsageDto })
  usage!: PlanUsageDto;
}
