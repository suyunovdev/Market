/**
 * SKELET seed'i (T-01): har rolda bitta soxta xodim — login'ni sinash uchun.
 * T-05 da Behruzbek uni to'liq seed bilan almashtiradi (ikki do'kon, tovarlar, sotuvlar).
 *
 * Parol `SEED_PASSWORD` env'dan olinadi, repoda yozilmaydi.
 * `NODE_ENV=production` bo'lsa seed o'zi to'xtaydi.
 */
import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../src/generated/prisma/client.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error("Production muhitida seed ishga tushirilmaydi");
}

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) {
  throw new Error("SEED_PASSWORD kamida 8 belgidan iborat bo'lishi kerak (.env)");
}

const USERS: { username: string; fullName: string; role: Role }[] = [
  { username: 'owner', fullName: "Do'kon egasi (demo)", role: Role.OWNER },
  { username: 'manager', fullName: 'Menejer (demo)', role: Role.MANAGER },
  { username: 'cashier', fullName: 'Kassir (demo)', role: Role.CASHIER },
  { username: 'storekeeper', fullName: 'Omborchi (demo)', role: Role.STOREKEEPER },
];

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const passwordHash = await bcrypt.hash(password!, 12);
  for (const user of USERS) {
    await prisma.user.upsert({
      where: { username: user.username },
      update: { fullName: user.fullName, role: user.role, passwordHash, isActive: true },
      create: { ...user, passwordHash, mustChangePassword: false },
    });
  }
  console.log(`Seed tayyor: ${USERS.map((u) => u.username).join(', ')}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
