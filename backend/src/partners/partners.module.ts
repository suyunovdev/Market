import { Module } from '@nestjs/common';
import { StoreModule } from '../store/store.module.js';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';
import { SuppliersController } from './suppliers.controller.js';
import { SuppliersService } from './suppliers.service.js';

@Module({
  imports: [StoreModule],
  controllers: [CustomersController, SuppliersController],
  providers: [CustomersService, SuppliersService],
  exports: [CustomersService, SuppliersService],
})
export class PartnersModule {}
