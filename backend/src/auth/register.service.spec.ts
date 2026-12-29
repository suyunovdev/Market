import { describe, expect, it } from 'vitest';
import type { ConfigService } from '@nestjs/config';
import { Role } from '../generated/prisma/client.js';
import { RegisterService } from './register.service.js';

describe('RegisterService (T-12 kontrakt)', () => {
  const config = {
    get: (key: string, fallback?: unknown) => (key === 'TRIAL_DAYS' ? 14 : fallback),
  } as unknown as ConfigService;
  const service = new RegisterService(config);

  it("yangi do'kon va OWNER kontrakt javobini qaytaradi", async () => {
    const res = await service.register({
      storeName: 'Baraka Market',
      fullName: 'Aziz Karimov',
      phone: '90 123 45 67',
      password: 'StrongPassword1!',
    });

    expect(res.user.role).toBe(Role.OWNER);
    expect(res.user.phone).toBe('+998901234567');
    expect(res.user.mustChangePassword).toBe(false);
    expect(res.user.telegramLinked).toBe(false);
    expect(res.user.store?.name).toBe('Baraka Market');
    expect(res.user.store?.slug).toBe('baraka-market');
    expect(res.user.store?.plan).toBe('STANDARD');
    expect(res.user.store?.effectivePlan).toBe('STANDARD');
    expect(res.user.store?.planExpiresAt).toBeTruthy();
    expect(res.user.store?.status).toBe('ACTIVE');
  });

  it("band so'zli nom uchun '-2' slug qaytaradi", async () => {
    const res = await service.register({
      storeName: 'Admin',
      fullName: 'Aziz Karimov',
      phone: '+998901234567',
      password: 'StrongPassword1!',
    });

    expect(res.user.store?.slug).toBe('admin-2');
  });
});
