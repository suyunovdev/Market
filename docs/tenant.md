# Do'konlarni ajratish (Tenant Isolation) — Jamoa uchun qo'llanma

Bu hujjat `docs/arxitektura.md` 10.1 va 9-bo'limlarning qisqa amaliy yo'riqnomasi (T-13).

## Asosiy qoidalar

1. Do'kon ma'lumotlari uchun doim `TenantPrismaService` (`this.tenantPrisma.db`) ishlating.
   Xom `PrismaService` faqat `auth`, `admin`, `telegram` va ochiq vitrina (`public`) modullarida, `storeId` qo'lda yozilgan holda ishlatiladi.
2. **Nested create taqiqlangan:**
   ```ts
   // Noto'g'ri — ichki qatorlar tenant filtridan o'tmaydi:
   tx.sale.create({ data: { ..., items: { create: [...] } } });

   // To'g'ri — bola qatorlarni alohida createMany bilan yozing:
   const sale = await tx.sale.create({ data: { ... } });
   await tx.saleItem.createMany({ data: items.map((i) => ({ ...i, saleId: sale.id })) });
   ```
3. **Xom SQL (`$queryRaw`):** tenant filtridan o'tmaydi — `"storeId" = ${storeId}` shartini **qo'lda** yozing. `$queryRawUnsafe` ishlatmang.
4. **Filial ruxsati:** `CASHIER` va `STOREKEEPER` faqat o'z filiali bilan ishlaydi. Service ichida:
   - `this.branchAccess.assertBranch(user, branchId)` → boshqa filial bo'lsa `403 BRANCH_FORBIDDEN`.
   - `this.branchAccess.resolveBranch(user, query.branchId)` → yuborilmasa o'z filialini qaytaradi.
5. **Boshqa do'kon ID'si:** `403` emas, doim `404 NOT_FOUND` qaytaring.
6. **Kontekstsiz joylar** (cron, bot, ochiq vitrina): `tenantPrisma.runAs(storeId, async () => { ... })`.

## Yangi jadval qo'shilganda

`backend/src/prisma/tenant-extension.ts` ichidagi `TENANT_MODELS` ro'yxatiga model nomini qo'shing (masalan, `'NewModel'`).

## Yangi endpoint qo'shilganda

1. `backend/test/roles.e2e-spec.ts` jadvaliga qator qo'shing: `[metod, yo'l, body?, ruxsatliRollar, radEtilganRollar]`.
2. T-05 merge bo'lgach `backend/test/tenant.e2e-spec.ts` jadvaliga qator qo'shing: `[metod, yo'l, kutilgan: 404 yoki bo'sh ro'yxat]` (A do'kon xodimi B do'kon ID'si bilan).

## Hozirgi holat (T-13 stub, 30.12)

- `TenantContextService` Node.js 24 ichidagi `AsyncLocalStorage` orqali ishlaydi (qo'shimcha kutubxonasiz).
- `applyTenantScope` va `createTenantPrismaExtension` tayyor hamda unit testlar bilan tekshirilgan.
- `T-05` (`schema.prisma` dagi barcha tenant jadvallari) `main`ga qo'shilgach:
  - `TenantPrismaService.db` ga `createTenantPrismaExtension` ulanadi;
  - `JwtAuthGuard` `storeId`, `branchId` va `STORE_BLOCKED` tekshiruvini qo'shadi;
  - `AuditService.log()` `AuditLog` jadvaliga yozadi;
  - `test/tenant.e2e-spec.ts` to'liq ikki do'kon bilan ishga tushiriladi.
