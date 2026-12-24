import { Module } from '@nestjs/common';
import { ExpensesController } from './expenses.controller.js';
import { ExpensesService } from './expenses.service.js';
import { InMemoryExpenseStore, StubShiftPort } from './expenses.store.js';
import { EXPENSE_SHIFT_PORT, EXPENSE_STORE } from './expenses.types.js';

@Module({
  controllers: [ExpensesController],
  providers: [
    ExpensesService,
    InMemoryExpenseStore,
    { provide: EXPENSE_STORE, useExisting: InMemoryExpenseStore },
    { provide: EXPENSE_SHIFT_PORT, useClass: StubShiftPort },
  ],
  exports: [ExpensesService],
})
export class ExpensesModule {}
