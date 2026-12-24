import { Module } from '@nestjs/common';
import { StoreModule } from '../store/store.module.js';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';
import {
  CustomerPaymentsController,
  SupplierPaymentsController,
} from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { SuppliersController } from './suppliers.controller.js';
import { SuppliersService } from './suppliers.service.js';

@Module({
  imports: [StoreModule],
  controllers: [
    CustomersController,
    SuppliersController,
    CustomerPaymentsController,
    SupplierPaymentsController,
  ],
  providers: [CustomersService, SuppliersService, PaymentsService],
  exports: [CustomersService, SuppliersService, PaymentsService],
})
export class PartnersModule {}
