import { Module } from '@nestjs/common';
import { PlansController } from './plans.controller.js';
import { PlanLimitsService } from './plan-limits.service.js';

@Module({
  controllers: [PlansController],
  providers: [PlanLimitsService],
  exports: [PlanLimitsService],
})
export class PlansModule {}
