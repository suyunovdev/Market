import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { StoreController } from './store.controller.js';
import { BranchesController } from './branches.controller.js';
import { StoreService } from './store.service.js';
import { BranchesService } from './branches.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [StoreController, BranchesController],
  providers: [StoreService, BranchesService],
  exports: [StoreService],
})
export class StoreModule {}
