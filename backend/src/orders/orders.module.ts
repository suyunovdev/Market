import { Module } from '@nestjs/common';
import { PublicStoreController } from './public-store.controller.js';
import { StorefrontService } from './storefront.service.js';

/** Onlayn buyurtmalar va vitrina ochiq API (T-58, T-59). */
@Module({
  controllers: [PublicStoreController],
  providers: [StorefrontService],
  exports: [StorefrontService],
})
export class OrdersModule {}
