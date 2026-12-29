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
 * T-45: filiallararo ko'chirish API (e2e).
 * JwtAuthGuard soxta foydalanuvchi qo'yadi — RolesGuard va controller yo'llari haqiqiy ishlaydi.
 */
describe('Filiallararo ko‘chirish API (e2e)', () => {
  let app: INestApplication;
  let currentRole = 'OWNER';

  const validTransfer = {
    fromBranchId: 1,
    toBranchId: 2,
    note: 'Hafta oxiri uchun',
    items: [{ productId: 41, quantity: 4 }],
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

  it('CASHIER /api/transfers ga kira olmaydi (403)', async () => {
    currentRole = 'CASHIER';
    const res = await request(app.getHttpServer()).get('/api/transfers').expect(403);
    expect(res.body).toMatchObject({ code: 'FORBIDDEN' });
  });

  it('CASHIER ko‘chirish yarata olmaydi (403)', async () => {
    currentRole = 'CASHIER';
    await request(app.getHttpServer()).post('/api/transfers').send(validTransfer).expect(403);
  });

  it('STOREKEEPER /api/transfers ro‘yxatini ko‘radi', async () => {
    currentRole = 'STOREKEEPER';
    const res = await request(app.getHttpServer()).get('/api/transfers').expect(200);
    expect(res.body.items[0]).toMatchObject({
      fromBranch: { id: 1 },
      toBranch: { id: 2 },
      items: [{ productId: 41, quantity: 4 }],
    });
    expect(res.body).toMatchObject({ page: 1, pageSize: expect.any(Number) });
  });

  it('POST /api/transfers hujjatni qaytaradi: fromBranch, toBranch, items (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send(validTransfer)
      .expect(201);
    expect(res.body).toMatchObject({
      id: 6,
      number: 2,
      note: 'Hafta oxiri uchun',
      fromBranch: { id: 1, name: 'Asosiy filial' },
      toBranch: { id: 2, name: 'Chilonzor filiali' },
      items: [{ productId: 41, quantity: 4 }],
    });
    expect(res.body.createdBy).toMatchObject({ id: 1 });
    expect(res.body.createdAt).toEqual(expect.any(String));
  });

  it('POST /api/transfers note berilmasa null bo‘ladi', async () => {
    const { note: _note, ...withoutNote } = validTransfer;
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send(withoutNote)
      .expect(201);
    expect(res.body.note).toBeNull();
  });

  it('POST /api/transfers fromBranchId bo‘lmasa 400', async () => {
    const { fromBranchId: _from, ...withoutFrom } = validTransfer;
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send(withoutFrom)
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/transfers toBranchId son bo‘lmasa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send({ ...validTransfer, toBranchId: 'ikkinchi' })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/transfers items bo‘sh bo‘lsa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send({ ...validTransfer, items: [] })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/transfers quantity 0 yoki manfiy bo‘lsa 400', async () => {
    for (const quantity of [0, -3]) {
      const res = await request(app.getHttpServer())
        .post('/api/transfers')
        .send({ ...validTransfer, items: [{ productId: 41, quantity }] })
        .expect(400);
      expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
    }
  });

  it('POST /api/transfers note 500 belgidan uzun bo‘lsa 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send({ ...validTransfer, note: 'a'.repeat(501) })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST /api/transfers ortiqcha maydonni rad etadi (400)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/transfers')
      .send({ ...validTransfer, status: 'POSTED' })
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('GET /api/transfers?branchId=abc -> 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/transfers?branchId=abc')
      .expect(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('GET /api/transfers?page=2&pageSize=5 sahifani qabul qiladi', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/transfers?page=2&pageSize=5')
      .expect(200);
    expect(res.body).toMatchObject({ page: 2, pageSize: 5 });
  });
});
