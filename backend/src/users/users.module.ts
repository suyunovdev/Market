import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { InMemoryUsersStore, StubSessionRevoker } from './users.store.js';
import { SESSION_REVOKER, USERS_STORE } from './users.types.js';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    InMemoryUsersStore,
    { provide: USERS_STORE, useExisting: InMemoryUsersStore },
    { provide: SESSION_REVOKER, useClass: StubSessionRevoker },
  ],
  exports: [UsersService],
})
export class UsersModule {}
