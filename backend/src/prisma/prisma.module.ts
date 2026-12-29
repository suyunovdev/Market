import { Global, Module } from '@nestjs/common';
import { BranchAccessService } from './branch-access.service.js';
import { PrismaService } from './prisma.service.js';
import { TenantContextService } from './tenant-context.service.js';
import { TenantPrismaService } from './tenant-prisma.service.js';

@Global()
@Module({
  providers: [PrismaService, TenantContextService, TenantPrismaService, BranchAccessService],
  exports: [PrismaService, TenantContextService, TenantPrismaService, BranchAccessService],
})
export class PrismaModule {}
