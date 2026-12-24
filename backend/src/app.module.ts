import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuditModule } from './audit/audit.module.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { StockModule } from './stock/stock.module.js';
import { PublicModule } from './public/public.module.js';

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
    StockModule,
    PublicModule,
  ],
})
export class AppModule {}
