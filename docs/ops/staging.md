# Staging

| | |
| --- | --- |
| Manzil | https://market.84-46-252-77.sslip.io (Swagger: `/api/docs`) |
| Ma'lumot | Faqat soxta (seed). Haqiqiy do'kon va mijoz ma'lumoti **kiritilmaydi** |
| Yangilanishi | `main`ga merge → CI yashil → "Deploy Staging" workflow → `/api/health` da yangi commit ko'rinadi |
| Mas'ul | Ilyos |

## Qanday ishlaydi

```mermaid
flowchart LR
  PR[PR main'ga merge] --> CI[CI: lint, typecheck, test, build]
  CI -->|yashil| D[Deploy Staging workflow]
  D -->|SSH, faqat commit SHA| S[Server: deploy.sh]
  S --> B[docker compose: db, backend, web]
  B --> H["/api/health: version = commit"]
```

- GitHub Actions serverga maxsus kalit bilan kiradi. Kalit **faqat** deploy skriptini ishga tushira oladi va faqat `main` tarixidagi commit'ni qabul qiladi — boshqa buyruq bajarib bo'lmaydi.
- Serverdagi `docker compose` fayli va sirlar (`.env`) repoda emas, serverda turadi. Shuning uchun repo public bo'lsa ham parol ochilmaydi.
- Backend konteyner ishga tushganda `prisma migrate deploy` qiladi. Migratsiya xato bersa, backend ko'tarilmaydi va deploy qizil bo'ladi — o'sha PR egasi tuzatadi.
- Staging'da `NODE_ENV=staging`: Swagger ochiq, cookie faqat HTTPS orqali, seed ishlaydi. Production'da bularning teskarisi (T-79).

## Deploy qizil bo'lsa

1. Actions → "Deploy Staging" → qaysi qadam yiqilganini ko'ring.
2. "Health check" yiqilgan bo'lsa — ko'pincha migratsiya yoki env xatosi. Guruhga yozing, Ilyos server logini ko'radi.
3. `main` qizil holda qolmaydi: tuzatish PR'i birinchi navbatda ko'riladi.

## Staging'ga kirish

Soxta xodimlarning loginlari va paroli guruhda emas, Ilyosdan shaxsan olinadi. Parolni hech qachon kodga, issue'ga yoki guruhga yozmang.
