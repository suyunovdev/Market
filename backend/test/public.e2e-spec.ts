import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

/** T-58: vitrina ochiq API — tokensiz ishlaydi, maxfiy maydon chiqmaydi. */
describe('Public vitrina (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const mockPrisma = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      pool: { end: vi.fn().mockResolvedValue(undefined) },
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  it("GET /api/public/stores/:slug tokensiz 200 va faqat ochiq maydonlar", async () => {
    const res = await request(app.getHttpServer()).get('/api/public/stores/baraka').expect(200);
    expect(res.body).toEqual({
      name: 'Baraka Market',
      slug: 'baraka',
      phone: '+998901234567',
      address: 'Toshkent, Chilonzor 5',
      acceptsOrders: true,
      deliveryEnabled: true,
      deliveryFee: 5000,
      minOrderAmount: 20000,
    });
  });

  it("yo'q yoki bloklangan do'kon 404 NOT_FOUND qaytaradi", async () => {
    const missing = await request(app.getHttpServer())
      .get('/api/public/stores/yoq')
      .expect(404);
    expect(missing.body.code).toBe('NOT_FOUND');

    await request(app.getHttpServer()).get('/api/public/stores/yopiq').expect(404);
  });

  it("GET products: faqat ko'rinadigan tovarlar, inStock bor, qoldiq/tannarx yo'q", async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products')
      .expect(200);

    expect(res.body.total).toBe(2);
    expect(res.body.items.map((p: { id: number }) => p.id)).toEqual([41, 42]);
    expect(res.body.items[0]).toEqual({
      id: 41,
      name: 'Coca-Cola 1,5 l',
      unit: 'PIECE',
      price: 12000,
      description: 'Gazli ichimlik',
      imageUrl: 'https://cdn.example.com/cola.jpg',
      categoryId: 2,
      inStock: true,
    });
    expect(res.body.items[1].inStock).toBe(false);
    for (const item of res.body.items) {
      expect(item).not.toHaveProperty('quantity');
      expect(item).not.toHaveProperty('reserved');
      expect(item).not.toHaveProperty('available');
      expect(item).not.toHaveProperty('cost');
    }
  });

  it('categoryId, search va sahifalash ishlaydi', async () => {
    const byCategory = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?categoryId=2')
      .expect(200);
    expect(byCategory.body.items.map((p: { id: number }) => p.id)).toEqual([41]);

    const bySearch = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?search=non')
      .expect(200);
    expect(bySearch.body.items.map((p: { id: number }) => p.id)).toEqual([42]);

    const paged = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?page=2&pageSize=1')
      .expect(200);
    expect(paged.body).toMatchObject({ total: 2, page: 2, pageSize: 1 });
    expect(paged.body.items).toHaveLength(1);
  });

  it("noto'g'ri query (categoryId=abc) 400 qaytaradi", () => {
    return request(app.getHttpServer())
      .get('/api/public/stores/baraka/products?categoryId=abc')
      .expect(400);
  });

  it("GET categories: faqat ko'rinadigan tovarlar toifalari", async () => {
    const res = await request(app.getHttpServer())
      .get('/api/public/stores/baraka/categories')
      .expect(200);
    expect(res.body).toEqual([
      { id: 1, name: 'Non mahsulotlari' },
      { id: 2, name: 'Ichimliklar' },
    ]);
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });
});
