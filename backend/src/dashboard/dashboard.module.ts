import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { InMemoryDashboardDataSource } from './dashboard.store.js';
import { DASHBOARD_DATA_SOURCE } from './dashboard.types.js';

@Module({
  controllers: [DashboardController],
  providers: [
    DashboardService,
    InMemoryDashboardDataSource,
    { provide: DASHBOARD_DATA_SOURCE, useExisting: InMemoryDashboardDataSource },
  ],
  exports: [DashboardService],
})
export class DashboardModule {}
