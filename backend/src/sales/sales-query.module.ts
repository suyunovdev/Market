import { Module } from '@nestjs/common';
import { SalesQueryController } from './sales-query.controller.js';
import { SalesQueryService } from './sales-query.service.js';

@Module({
  controllers: [SalesQueryController],
  providers: [SalesQueryService],
  exports: [SalesQueryService],
})
export class SalesQueryModule {}
