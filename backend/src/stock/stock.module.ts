import { Module } from '@nestjs/common';
import { PosCatalogController, ReceiptsController, StockController } from './stock.controller.js';
import { StockService } from './stock.service.js';

/** Ombor: qoldiq, harakatlar, kirim (T-27), hisobdan chiqarish (T-32), ko'chirish (T-45). */
@Module({
  controllers: [StockController, PosCatalogController, ReceiptsController],
  providers: [StockService],
  exports: [StockService],
})
export class StockModule {}
