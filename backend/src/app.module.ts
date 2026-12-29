import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuditModule } from './audit/audit.module.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { SuppliersModule } from './suppliers/suppliers.module.js';

/**
 * Ildiz modul. Yangi modul (masalan, `CatalogModule`) shu ro'yxatga qo'shiladi.
 * Modullar va egalari — arxitektura.md, 4-bo'lim.
 */
@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    AuditModule,
    HealthModule,
    AuthModule,
    CatalogModule,
    CustomersModule,
    SuppliersModule,
  ],
})
export class AppModule {}
