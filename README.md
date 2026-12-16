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

## Stack

NestJS 12 + Prisma 7 + PostgreSQL 17 · React 19 + Vite + Ant Design 6 + TanStack Query · Docker Compose · GitHub Actions · Node.js 24 LTS.

## Ishga tushirish

Skelet (backend va frontend) 20.12.2026 da qo'shiladi (T-01). Ishga tushirish buyruqlari shu yerda bo'ladi.

## Qoidalar qisqacha

- `main`ga faqat PR orqali, kamida bitta tasdiq bilan. O'z PR'ingizni o'zingiz merge qilmaysiz.
- Repo **public**: parol, token, `.env`, haqiqiy do'kon va mijoz ma'lumoti hech qachon repoga tushmaydi.
- Git'da GitHub'ning noreply email'i ishlatiladi.
