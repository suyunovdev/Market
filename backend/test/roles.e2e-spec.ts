import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import type { Role } from '../src/generated/prisma/client.js';

interface RoleCase {
  method: 'get' | 'post' | 'patch';
  path: string;
  body?: Record<string, unknown>;
  expected: Record<Role, number>;
}

const ROLE_CASES: RoleCase[] = [
  {
    method: 'get',
    path: '/api/categories',
    expected: { SUPER_ADMIN: 200, OWNER: 200, MANAGER: 200, CASHIER: 200, STOREKEEPER: 200 },
  },
  {
    method: 'post',
    path: '/api/categories',
    body: { name: 'Ichimliklar' },
    expected: { SUPER_ADMIN: 403, OWNER: 201, MANAGER: 201, CASHIER: 403, STOREKEEPER: 201 },
  },
  {
    method: 'patch',
    path: '/api/categories/1',
    body: { name: 'Ichimliklar 2' },
    expected: { SUPER_ADMIN: 403, OWNER: 200, MANAGER: 200, CASHIER: 403, STOREKEEPER: 200 },
  },
  {
    method: 'get',
    path: '/api/products',
    expected: { SUPER_ADMIN: 200, OWNER: 200, MANAGER: 200, CASHIER: 200, STOREKEEPER: 200 },
  },
  {
    method: 'get',
    path: '/api/products/by-barcode/200000000417',
    expected: { SUPER_ADMIN: 200, OWNER: 200, MANAGER: 200, CASHIER: 200, STOREKEEPER: 200 },
  },
  {
    method: 'post',
    path: '/api/products',
    body: { name: 'Olma', unit: 'KG', salePrice: 12000 },
    expected: { SUPER_ADMIN: 403, OWNER: 201, MANAGER: 201, CASHIER: 403, STOREKEEPER: 201 },
  },
  {
    method: 'get',
    path: '/api/products/41',
    expected: { SUPER_ADMIN: 200, OWNER: 200, MANAGER: 200, CASHIER: 200, STOREKEEPER: 200 },
  },
  {
    method: 'patch',
    path: '/api/products/41',
    body: { salePrice: 15000 },
    expected: { SUPER_ADMIN: 403, OWNER: 200, MANAGER: 200, CASHIER: 403, STOREKEEPER: 200 },
  },
  {
    method: 'post',
    path: '/api/products/41/generate-barcode',
    expected: { SUPER_ADMIN: 403, OWNER: 201, MANAGER: 201, CASHIER: 403, STOREKEEPER: 201 },
  },
];

const USERS: Record<number, { id: number; fullName: string; username: string; role: Role; isActive: boolean; mustChangePassword: boolean }> = {
  1: { id: 1, fullName: 'Super Admin', username: 'admin', role: 'SUPER_ADMIN', isActive: true, mustChangePassword: false },
  2: { id: 2, fullName: 'Owner', username: 'owner', role: 'OWNER', isActive: true, mustChangePassword: false },
  3: { id: 3, fullName: 'Manager', username: 'manager', role: 'MANAGER', isActive: true, mustChangePassword: false },
  4: { id: 4, fullName: 'Cashier', username: 'cashier', role: 'CASHIER', isActive: true, mustChangePassword: false },
  5: { id: 5, fullName: 'Storekeeper', username: 'storekeeper', role: 'STOREKEEPER', isActive: true, mustChangePassword: false },
};

const ROLE_IDS: Record<Role, number> = {
  SUPER_ADMIN: 1,
  OWNER: 2,
  MANAGER: 3,
  CASHIER: 4,
  STOREKEEPER: 5,
};

describe('Rollar matritsasi (e2e, T-13)', () => {
  let app: INestApplication;
  const tokens = new Map<Role, string>();

  const prisma = {
    $connect: vi.fn(),
    $disconnect: vi.fn(),
    pool: { end: vi.fn() },
    user: {
      findUnique: vi.fn(async ({ where }: { where: { id: number } }) => USERS[where.id] ?? null),
    },
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();

    const jwt = module.get(JwtService);
    const config = module.get(ConfigService);
    const secret = config.get<string>('JWT_ACCESS_SECRET');
    for (const [role, id] of Object.entries(ROLE_IDS) as [Role, number][]) {
      tokens.set(role, await jwt.signAsync({ sub: id, role }, { secret, expiresIn: '15m' }));
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it("tokensiz so'rovlar 401 qaytaradi", async () => {
    const server = app.getHttpServer();
    for (const testCase of ROLE_CASES) {
      const req = request(server)[testCase.method](testCase.path);
      if (testCase.body) {
        await req.send(testCase.body).expect(401);
      } else {
        await req.expect(401);
      }
    }
  });

  it.each(ROLE_CASES)('$method $path rollar boyicha togri status qaytaradi', async (testCase) => {
    const server = app.getHttpServer();
    for (const [role, expectedStatus] of Object.entries(testCase.expected) as [Role, number][]) {
      const token = tokens.get(role);
      if (!token) throw new Error(`Token topilmadi: ${role}`);
      const req = request(server)
        [testCase.method](testCase.path)
        .set('Authorization', `Bearer ${token}`);
      if (testCase.body) {
        await req.send(testCase.body).expect(expectedStatus);
      } else {
        await req.expect(expectedStatus);
      }
    }
  });
});
