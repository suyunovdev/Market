import { Module } from '@nestjs/common';
import { ShiftReportsController } from './shift-reports.controller.js';
import { ShiftReportsService } from './shift-reports.service.js';

@Module({
  controllers: [ShiftReportsController],
  providers: [ShiftReportsService],
  exports: [ShiftReportsService],
})
export class ShiftReportsModule {}
