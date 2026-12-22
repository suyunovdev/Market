import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter.js';
import { validationExceptionFactory } from '../src/common/filters/validation-exception.factory.js';

/**
 * T-58: vitrina ochiq API (e2e).
 * Token yuborilmaydi — `@Public()` ishlashi shu bilan tekshiriladi.
 * Ma'lumot hozircha `StorefrontService` dagi soxta namunadan (T-05 dan keyin Prisma mock bilan almashtiriladi).
 */
describe('Vitrina ochiq API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const mockPrisma = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      pool: { end: vi.fn().mockResolvedValue(undefined) },
    };

    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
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
    if (app) {
      await app.close();
    }
  });

  it("tokensiz do'kon ma'lumoti 200 qaytaradi", async () => {
    const res = await request(app.getHttpServer()).get('/api/public/stores/baraka').expect(200);
    expect(res.body).toEqual({
      name: 'Baraka Market',
      slug: 'baraka',
      phone: '+998901234567',
      address: 'Chilonzor, 12-uy',
      acceptsOrders: true,
      deliveryEnabled: true,
      deliveryFee: 15000,
      minOrderAmount: 50000,
    });
  });

  it("yo'q yoki bloklangan do'kon 404 qaytaradi", async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/bloklangan')
      .expect(404);
    expect(res.body).toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });
  });

  it("bloklangan do'konning toifalari va tovarlari ham 404", async () => {
    await request(app.getHttpServer())
      .get('/api/public/stores/bloklangan/categories')
      .expect(404);
    await request(app.getHttpServer())
      .get('/api/public/stores/bloklangan/products')
      .expect(404);
  });

  it('faqat showOnline tovarlar chiqadi, tannarx va aniq qoldiq yo\'q', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products')
      .expect(200);
    expect(res.body).toMatchObject({ total: 3, page: 1, pageSize: 20 });
    expect(res.body.items.map((p: { id: number }) => p.id)).toEqual([41, 42, 43]);
    for (const item of res.body.items) {
      expect(item).not.toHaveProperty('costPrice');
      expect(item).not.toHaveProperty('quantity');
      expect(item).not.toHaveProperty('reserved');
      expect(typeof item.inStock).toBe('boolean');
    }
    // 42: qoldiq 3, band 3 → bo'sh qoldiq 0
    expect(res.body.items[1]).toMatchObject({ id: 42, inStock: false });
  });

  it('categoryId va search bo\'yicha filtrlaydi', async () => {
    const cola = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?search=COLA')
      .expect(200);
    expect(cola.body.items.map((p: { id: number }) => p.id)).toEqual([41]);

    const sweets = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?categoryId=2')
      .expect(200);
    expect(sweets.body.items.map((p: { id: number }) => p.id)).toEqual([43]);
  });

  it('sahifalash ishlaydi: page=2&pageSize=2 → bitta tovar', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?page=2&pageSize=2')
      .expect(200);
    expect(res.body).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(res.body.items.map((p: { id: number }) => p.id)).toEqual([43]);
  });

  it('noto\'g\'ri page (0) → 400 VALIDATION_ERROR', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?page=0')
      .expect(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it("toifalar ro'yxati id va nomdan iborat", async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/categories')
      .expect(200);
    expect(res.body).toEqual([
      { id: 1, name: 'Ichimliklar' },
      { id: 2, name: 'Shirinliklar' },
    ]);
  });

  it("xodim endpoint'i baribir 401 qaytaradi (ochiq faqat vitrina)", async () => {
    await request(app.getHttpServer()).get('/api/stock').expect(401);
  });
});
