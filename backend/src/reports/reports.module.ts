import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';
import { InMemoryReportDataSource } from './reports.store.js';
import { REPORT_DATA_SOURCE } from './reports.types.js';

@Module({
  controllers: [ReportsController],
  providers: [
    ReportsService,
    InMemoryReportDataSource,
    { provide: REPORT_DATA_SOURCE, useExisting: InMemoryReportDataSource },
  ],
  exports: [ReportsService],
})
export class ReportsModule {}
