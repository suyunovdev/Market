import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { JwtAuthGuard } from '../src/common/guards/jwt-auth.guard.js';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter.js';
import { validationExceptionFactory } from '../src/common/filters/validation-exception.factory.js';

/**
 * T-27: ombor API (e2e).
 * Token haqiqiy tekshirilmaydi — JwtAuthGuard soxta foydalanuvchi qo'yadi,
 * shunda RolesGuard va controller yo'llari haqiqiy ishlaydi.
 */
describe('Ombor API (e2e)', () => {
  let app: INestApplication;
  let currentRole = 'OWNER';

  const validReceipt = {
    branchId: 1,
    supplierId: 5,
    note: 'Haftalik kirim',
    items: [{ productId: 41, quantity: 10, unitCost: 2000 }],
  };

  beforeEach(async () => {
    currentRole = 'OWNER';
    const mockPrisma = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      pool: { end: vi.fn().mockResolvedValue(undefined) },
    };
    const fakeGuard = {
      canActivate: (ctx: { switchToHttp: () => { getRequest: () => { user?: unknown } } }) => {
        ctx.switchToHttp().getRequest().user = {
          id: 1,
          role: currentRole,
          storeId: 1,
          branchId: 1,
          fullName: 'Test User',
        };
        return true;
      },
    };

    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .overrideProvider(JwtAuthGuard)
      .useValue(fakeGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: validationExceptionFactory,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    if (app) await app.close();
  });

  it('GET /api/stock qoldiq ro‘yxatini qaytaradi', async () => {
    const res = await request(app.getHttpServer()).get('/api/stock').expect(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items[0]).toMatchObject({ quantity: 24, reserved: 2, available: 22 });
  });

  it('CASHIER /api/stock/movements ga kira olmaydi (403)', async () => {
    currentRole = 'CASHIER';
    const res = await request(app.getHttpServer()).get('/api/stock/movements').expect(403);
    expect(res.body).toMatchObject({ code: 'FORBIDDEN' });
  });

  it('STOREKEEPER /api/stock/movements ni ko‘radi', async () => {
    currentRole = 'STOREKEEPER';
    const res = await request(app.getHttpServer()).get('/api/stock/movements').expect(200);
    expect(res.body.items[0]).toMatchObject({ type: 'RECEIPT', quantity: 10 });
  });

  it('GET /api/pos/catalog available bilan tovar qaytaradi', async () => {
    const res = await request(app.getHttpServer()).get('/api/pos/catalog').expect(200);
    expect(res.body[0]).toMatchObject({ id: 41, available: 22 });
  });

  it('POST /api/receipts noto‘g‘ri tana bilan 400 beradi', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/receipts')
      .send({ branchId: 1, items: [] })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/receipts -> DRAFT, keyin post -> POSTED', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/receipts')
      .send(validReceipt)
      .expect(201);
    expect(created.body).toMatchObject({ id: 7, status: 'DRAFT', note: 'Haftalik kirim' });

    const posted = await request(app.getHttpServer())
      .post(`/api/receipts/${created.body.id}/post`)
      .expect(201);
    expect(posted.body.status).toBe('POSTED');
    expect(posted.body.postedAt).not.toBeNull();
  });

  it('GET /api/receipts ro‘yxatida items bo‘sh massiv bo‘ladi', async () => {
    const res = await request(app.getHttpServer()).get('/api/receipts').expect(200);
    expect(res.body.items[0].items).toEqual([]);
  });

  it('GET /api/receipts/abc -> 400 (id son emas)', async () => {
    await request(app.getHttpServer()).get('/api/receipts/abc').expect(400);
  });
});
