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
 * T-32: hisobdan chiqarish va inventarizatsiya API (e2e).
 * JwtAuthGuard soxta foydalanuvchi qo'yadi — RolesGuard va controller yo'llari haqiqiy ishlaydi.
 */
describe('Hisobdan chiqarish va inventarizatsiya API (e2e)', () => {
  let app: INestApplication;
  let currentRole = 'OWNER';

  const validWriteOff = {
    branchId: 1,
    reason: "Muddati o'tgan",
    items: [{ productId: 41, quantity: 2 }],
  };

  const validInventory = { branchId: 1, note: 'Oylik sanash' };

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

  // ---------- Hisobdan chiqarish ----------

  it('CASHIER /api/write-offs ga kira olmaydi (403)', async () => {
    currentRole = 'CASHIER';
    const res = await request(app.getHttpServer()).get('/api/write-offs').expect(403);
    expect(res.body).toMatchObject({ code: 'FORBIDDEN' });
  });

  it('STOREKEEPER /api/write-offs ro‘yxatini ko‘radi', async () => {
    currentRole = 'STOREKEEPER';
    const res = await request(app.getHttpServer()).get('/api/write-offs').expect(200);
    expect(res.body.items[0]).toMatchObject({
      reason: "Muddati o'tgan",
      items: [{ productId: 41, quantity: 2 }],
    });
  });

  it('POST /api/write-offs sabab va qatorlarni qaytaradi (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/write-offs')
      .send(validWriteOff)
      .expect(201);
    expect(res.body).toMatchObject({
      id: 3,
      reason: "Muddati o'tgan",
      items: [{ productId: 41, quantity: 2 }],
    });
  });

  it('POST /api/write-offs sabab 3 belgidan qisqa bo‘lsa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/write-offs')
      .send({ ...validWriteOff, reason: 'ab' })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/write-offs items bo‘sh bo‘lsa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/write-offs')
      .send({ ...validWriteOff, items: [] })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  // ---------- Inventarizatsiya ----------

  it('CASHIER inventarizatsiyani ko‘ra olmaydi (403)', async () => {
    currentRole = 'CASHIER';
    await request(app.getHttpServer()).get('/api/inventories').expect(403);
  });

  it('POST /api/inventories -> DRAFT, countedCount (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/inventories')
      .send(validInventory)
      .expect(201);
    expect(res.body).toMatchObject({ id: 4, status: 'DRAFT', note: 'Oylik sanash' });
    expect(res.body.items[0]).toMatchObject({ currentQty: 9, countedQty: 8, expectedQty: null });
  });

  it('POST /api/inventories branchId bo‘lmasa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/inventories')
      .send({ note: 'oysiz' })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('GET /api/inventories ro‘yxatida items bo‘sh massiv bo‘ladi', async () => {
    const res = await request(app.getHttpServer()).get('/api/inventories').expect(200);
    expect(res.body.items[0].items).toEqual([]);
  });

  it('GET /api/inventories/abc -> 400 (id son emas)', async () => {
    await request(app.getHttpServer()).get('/api/inventories/abc').expect(400);
  });

  it('PATCH /api/inventories/:id/items sanalgan miqdorni saqlaydi', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/inventories/4/items')
      .send({ items: [{ productId: 41, countedQty: 3 }] })
      .expect(200);
    expect(res.body.items[0]).toMatchObject({ productId: 41, countedQty: 3 });
  });

  it('PATCH /api/inventories/:id/items manfiy miqdor -> 400', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/inventories/4/items')
      .send({ items: [{ productId: 41, countedQty: -1 }] })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('STOREKEEPER inventarizatsiyani yakunlay olmaydi (403)', async () => {
    currentRole = 'STOREKEEPER';
    const res = await request(app.getHttpServer())
      .post('/api/inventories/4/complete')
      .expect(403);
    expect(res.body).toMatchObject({ code: 'FORBIDDEN' });
  });

  it('OWNER yakunlaydi -> POSTED, expectedQty va difference to‘ladi', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/inventories/4/complete')
      .expect(201);
    expect(res.body).toMatchObject({ id: 4, status: 'POSTED' });
    expect(res.body.postedAt).not.toBeNull();
    expect(res.body.items[0]).toMatchObject({ expectedQty: 9, difference: -1 });
  });

  it('STOREKEEPER inventarizatsiyani bekor qila olmaydi (403), OWNER — bekor qiladi', async () => {
    currentRole = 'STOREKEEPER';
    await request(app.getHttpServer()).post('/api/inventories/4/cancel').expect(403);

    currentRole = 'OWNER';
    const res = await request(app.getHttpServer())
      .post('/api/inventories/4/cancel')
      .expect(201);
    expect(res.body.status).toBe('CANCELLED');
  });
});
