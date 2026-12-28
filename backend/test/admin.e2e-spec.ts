import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { hashPassword } from '../src/common/password.js';
import type { Role } from '../src/generated/prisma/client.js';

describe('Admin API (e2e)', () => {
  let app: INestApplication;
  let passwordHash: string;
  let testPassword: string;
  let currentRole: Role = 'SUPER_ADMIN';
  let nextId = 1;
  const tokens = new Map<
    string,
    { id: number; userId: number; revokedAt: Date | null; expiresAt: Date; replacedById?: number }
  >();

  const makeUser = () => ({
    id: 1,
    fullName: 'Test Admin',
    username: 'admin-test',
    passwordHash,
    role: currentRole,
    isActive: true,
    mustChangePassword: false,
  });

  const prisma = {
    $connect: vi.fn(),
    $disconnect: vi.fn(),
    pool: { end: vi.fn() },
    user: {
      findUnique: vi.fn(async () => makeUser()),
      update: vi.fn(async () => makeUser()),
    },
    $queryRaw: vi.fn(async () => [{ '?column?': 1 }]),
    refreshToken: {
      create: vi.fn(
        async ({ data }: { data: { userId: number; tokenHash: string; expiresAt: Date } }) => {
          const record = {
            id: nextId++,
            userId: data.userId,
            revokedAt: null,
            expiresAt: data.expiresAt,
          };
          tokens.set(data.tokenHash, record);
          return record;
        },
      ),
      findUnique: vi.fn(async ({ where }: { where: { tokenHash: string } }) => {
        const record = tokens.get(where.tokenHash);
        return record ? { ...record, user: makeUser() } : null;
      }),
      updateMany: vi.fn(async () => ({ count: 0 })),
      update: vi.fn(async () => undefined),
    },
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback(prisma)),
  };

  async function loginAs(role: Role): Promise<string> {
    currentRole = role;
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'admin-test', password: testPassword })
      .expect(200);
    return res.body.accessToken as string;
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    tokens.clear();
    nextId = 1;
    currentRole = 'SUPER_ADMIN';
    testPassword = crypto.randomBytes(16).toString('hex');
    passwordHash = await hashPassword(testPassword);

    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('tokensiz so‘rovlar 401 qaytaradi', async () => {
    await request(app.getHttpServer()).get('/api/admin/stats').expect(401);
    await request(app.getHttpServer()).get('/api/admin/stores').expect(401);
  });

  it('OWNER va CASHIER /api/admin/* endpointlariga 403 oladi', async () => {
    const ownerToken = await loginAs('OWNER');
    await request(app.getHttpServer())
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/admin/stores')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .post('/api/admin/stores/1/block')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ reason: 'Ruxsatsiz urinish' })
      .expect(403);

    const cashierToken = await loginAs('CASHIER');
    await request(app.getHttpServer())
      .get('/api/admin/stores')
      .set('Authorization', `Bearer ${cashierToken}`)
      .expect(403);
  });

  it('SUPER_ADMIN do‘konlar ro‘yxati, tarif, bloklash va 404 bilan ishlaydi', async () => {
    const token = await loginAs('SUPER_ADMIN');
    const server = app.getHttpServer();

    const stats = await request(server)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(stats.body).toHaveProperty('storesTotal');
    expect(stats.body).toHaveProperty('byPlan');

    const stores = await request(server)
      .get('/api/admin/stores')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(stores.body.items)).toBe(true);
    expect(stores.body.items[0]).not.toHaveProperty('revenue');
    expect(stores.body.items[0]).not.toHaveProperty('customers');

    await request(server)
      .get('/api/admin/stores/999')
      .set('Authorization', `Bearer ${token}`)
      .expect(404);

    const planRes = await request(server)
      .post('/api/admin/stores/1/plan')
      .set('Authorization', `Bearer ${token}`)
      .send({ plan: 'BUSINESS', months: 2, amount: 698000 })
      .expect(200);
    expect(planRes.body.plan).toBe('BUSINESS');

    await request(server)
      .post('/api/admin/stores/1/block')
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: '' })
      .expect(400);

    const blocked = await request(server)
      .post('/api/admin/stores/1/block')
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: 'Sinov bloklash' })
      .expect(200);
    expect(blocked.body.status).toBe('BLOCKED');

    const unblocked = await request(server)
      .post('/api/admin/stores/1/unblock')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(unblocked.body.status).toBe('ACTIVE');
  });
});
