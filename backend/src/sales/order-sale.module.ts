import { Module } from '@nestjs/common';
import { OrderSaleService } from './order-sale.service.js';

@Module({
  providers: [OrderSaleService],
  exports: [OrderSaleService],
})
export class OrderSaleModule {}
