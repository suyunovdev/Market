import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';
import { InMemoryCustomersStore } from './customers.store.js';
import { CUSTOMERS_STORE } from './customers.types.js';

@Module({
  controllers: [CustomersController],
  providers: [
    CustomersService,
    InMemoryCustomersStore,
    { provide: CUSTOMERS_STORE, useExisting: InMemoryCustomersStore },
  ],
  exports: [CustomersService],
})
export class CustomersModule {}
