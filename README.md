# Market

Do'konlar uchun SaaS platforma: kassa (POS), ombor, qarz daftar, xarajatlar, hisobotlar, onlayn vitrina va Telegram orqali buyurtma. Har bir do'kon o'zi ro'yxatdan o'tadi va bitta umumiy tizimda faqat o'z ma'lumotlari bilan ishlaydi.

F-18 jamoaviy o'quv loyihasi · 18.12.2026 – 03.02.2027 · mentor: Ilyos Suyunov.

## Hujjatlar

| Hujjat | Nima uchun |
| --- | --- |
| [docs/arxitektura.md](docs/arxitektura.md) | Tizim tuzilishi, ma'lumotlar modeli, biznes qoidalar, xavfsizlik — **hamma o'qiydi** |
| [docs/api.md](docs/api.md) | API kontrakti: endpoint'lar, tiplar, xato kodlari |
| [docs/tz/README.md](docs/tz/README.md) | Jamoa, ish tartibi, "Bajarildi" sharti, kim kimni kutadi, demolar |
| [docs/tz/](docs/tz/) | Har a'zoning TZ'i |
| [docs/tz/tasklar.csv](docs/tz/tasklar.csv) | Hamma 80 task bitta jadvalda |
| [docs/ai/](docs/ai/) | Har a'zoning AI yordamchisi uchun ko'rsatma |
| `jamoa/<ism>` branch'lari | Har a'zoning shaxsiy sahifasi: vazifalar, muddatlar, bog'liqliklar ([ro'yxat](docs/tz/README.md#shaxsiy-sahifangiz)) |

Treker — GitHub [Issues](../../issues) va Projects.

**Loyiha holati:** https://suyunovdev.github.io/Market/ — umumiy va har bir a'zo bo'yicha bajarilgan ish foizlarda, har 10 daqiqada yangilanadi. Foiz qanday hisoblanishi sahifaning oxirida; manbasi `progress/`.

## Stack

NestJS 12 + Prisma 7 + PostgreSQL 17 · React 19 + Vite + Ant Design 6 + TanStack Query · Docker Compose · GitHub Actions · Node.js 24 LTS.

## Ishga tushirish

Kerak: **Node.js 24** (`nvm use` — `.nvmrc` bor), **Docker** (faqat lokal PostgreSQL uchun), Git.

```bash
git clone https://github.com/suyunovdev/Market.git && cd Market

# 1. Backend — http://localhost:3000/api, Swagger: http://localhost:3000/api/docs
cd backend
cp .env.example .env          # JWT_ACCESS_SECRET va SEED_PASSWORD ni to'ldiring (pastda)
npm install
npm run dev                   # bazani Docker'da ko'taradi, migratsiyalarni qo'llaydi, serverni yoqadi
npm run db:seed               # boshqa terminalda, bir marta: soxta xodimlar

# 2. Frontend — http://localhost:5173 (/api so'rovlari 3000-portga proksi bo'ladi)
cd ../frontend
npm install
npm run dev
```

`.env` uchun qiymatlar: `JWT_ACCESS_SECRET` — `openssl rand -base64 48` natijasi; `SEED_PASSWORD` — o'zingiz o'ylagan kamida 8 belgili parol. `.env` repoga tushmaydi.

Seed'dan keyin kirish: login `owner`, `manager`, `cashier` yoki `storekeeper`, parol — `SEED_PASSWORD`. Har rol o'z bosh sahifasiga tushadi. T-05 va T-11 dan keyin login telefon raqami bo'ladi, seed ikki do'kon yaratadi.

| Buyruq | Qayerda | Nima qiladi |
| --- | --- | --- |
| `npm run lint` · `npm run typecheck` · `npm test` | backend, frontend | CI shularni har PR'da tekshiradi |
| `npm run test:e2e` | backend | E2E testlar (`test/`) |
| `npm run db:migrate -- --name <nom>` | backend | Sxema o'zgarganda yangi migratsiya (arxitektura.md 12) |
| `npm run db:reset` | backend | Lokal bazani noldan: migratsiyalar + seed |
| `npm run gen:api` | frontend | Backend ishlab turganda Swagger'dan `src/api/schema.d.ts` ni yangilaydi |

3000-port band bo'lsa: backend `.env` da `PORT=3100`, frontend `API_PROXY_TARGET=http://localhost:3100 npm run dev`.

## Staging

https://market.84-46-252-77.sslip.io — `main`ga har merge'dan keyin CI yashil bo'lsa avtomatik yangilanadi (Actions → "Deploy Staging"). Baza alohida, ichida faqat soxta ma'lumot. Qanday ishlashi: [docs/ops/staging.md](docs/ops/staging.md).

## Qoidalar qisqacha

- `main`ga faqat PR orqali, kamida bitta tasdiq bilan. O'z PR'ingizni o'zingiz merge qilmaysiz.
- Repo **public**: parol, token, `.env`, haqiqiy do'kon va mijoz ma'lumoti hech qachon repoga tushmaydi.
- Git'da GitHub'ning noreply email'i ishlatiladi.
