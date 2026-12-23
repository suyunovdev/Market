import { Module } from '@nestjs/common';
import { StoreController } from './store.controller.js';
import { StoreService } from './store.service.js';
import { InMemoryStoreRepository } from './store.store.js';
import { STORE_SETTINGS_REPOSITORY } from './store.types.js';

@Module({
  controllers: [StoreController],
  providers: [
    StoreService,
    InMemoryStoreRepository,
    { provide: STORE_SETTINGS_REPOSITORY, useExisting: InMemoryStoreRepository },
  ],
  exports: [StoreService],
})
export class StoreModule {}
