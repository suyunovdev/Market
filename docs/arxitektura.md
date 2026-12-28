# Market arxitekturasi

> **Holat:** v1.0, qoralama (16.12.2026). T-04 da Ilyos jamoaga tushuntiradi. T-02 (do'kon egalari bilan suhbat) va T-03 (MVP, rollar, tariflar) natijasiga qarab yangilanadi.
> Bu hujjat faqat PR orqali o'zgartiriladi. PR'ni Behruzbek va Ilyos ko'rib chiqadi.

**Kim o'qiydi:** hamma. Keyin o'z TZ'ingizni o'qing: [tz/README.md](tz/README.md). Endpoint'lar ro'yxati va javob shakllari: [api.md](api.md).

## Mundarija

1. [Bir qarashda](#1-bir-qarashda)
2. [Asosiy qarorlar](#2-asosiy-qarorlar)
3. [Tizim sxemasi](#3-tizim-sxemasi)
4. [Backend modullari va egalari](#4-backend-modullari-va-egalari)
5. [Frontend tuzilmasi va sahifalar](#5-frontend-tuzilmasi-va-sahifalar)
6. [Ma'lumotlar modeli](#6-malumotlar-modeli)
7. [Biznes qoidalar](#7-biznes-qoidalar)
8. [Asosiy oqimlar](#8-asosiy-oqimlar)
9. [Rollar va ruxsatlar](#9-rollar-va-ruxsatlar)
10. [Xavfsizlik](#10-xavfsizlik)
11. [Muhitlar, deploy va backup](#11-muhitlar-deploy-va-backup)
12. [Kod qoidalari](#12-kod-qoidalari)
13. [Ochiq savollar va qarorlar](#13-ochiq-savollar-va-qarorlar)

---

## 1. Bir qarashda

**Market** — do'konlar uchun SaaS platforma. Do'kon egasi saytga kirib o'zi ro'yxatdan o'tadi va shu zahoti ishlay boshlaydi: tovarlarni kiritadi, kirim qiladi, kassada sotadi, qarz daftarini yuritadi, hisobotni ko'radi. Xaridorlar esa do'konning onlayn vitrinasi yoki Telegram orqali buyurtma bera oladi.

- **Bitta tizim — ko'p do'kon (multi-tenant).** Hamma do'kon bitta backend va bitta bazada ishlaydi. Har bir ma'lumot qatorida `storeId` bor va bir do'kon boshqa do'konning hech narsasini ko'rmaydi (10.1). Bu loyihadagi **eng muhim qoida**.
- **Modulli monolit.** Bitta NestJS backend (ichi modullarga bo'lingan), bitta React SPA, bitta PostgreSQL. Hammasi bitta serverda, Docker Compose bilan.
- Frontend va backend faqat **REST API** orqali gaplashadi. Kontrakt — Swagger (OpenAPI). Frontend tiplari Swagger'dan avtomatik generatsiya qilinadi.
- **Avval kontrakt.** Har backend task birinchi kuni endpoint shaklini (controller + DTO + Swagger, soxta javob bilan) alohida kichik PR qiladi. Frontend shu shakl bo'yicha darhol ishni boshlaydi.
- **Skelet tayyor.** Login, sessiyalar, rollar guard'i, xato formati, CI va staging deploy 18.12 da repoda ishlab turadi (T-01). Jamoa birinchi kundan modul yozadi, skeletni kutmaydi.
- Har modulning **bitta egasi** bor (4-bo'lim). Boshqa birovning moduliga tegish kerak bo'lsa, egasi bilan kelishasiz va PR'ni o'sha odam ko'rib chiqadi.

**MVP'da bor:** ro'yxatdan o'tish va tariflar, filiallar, xodimlar va rollar, tovar katalogi (shtrix-kod, rasm, Excel import), ombor (kirim, qoldiq, hisobdan chiqarish, inventarizatsiya, filiallararo ko'chirish), kassa (smena, sotuv, chek, qaytarish), mijozlar va qarz daftar, yetkazib beruvchilar, xarajatlar, hisobotlar va dashboard, onlayn vitrina, Telegram bot, super-admin paneli.

**MVP'da yo'q:** offline kassa, fiskal chek (onlayn-NKM), ko'p valyuta, onlayn to'lov (Click/Payme orqali buyurtma to'lash), SMS, tarozi shtrix-kodlari, mobil ilova. Bular 13-bo'limda.

## 2. Asosiy qarorlar

| # | Qaror | Nega | Nimadan voz kechdik |
| --- | --- | --- | --- |
| Q1 | Modulli monolit (NestJS modullari) | 10 kishi, 6 hafta: bitta deploy, bitta baza, debug oson | Mikroservislar — keraksiz murakkablik |
| Q2 | Multi-tenant: **bitta baza, har jadvalda `storeId`** + Prisma extension filtrni o'zi qo'shadi | Yangi do'kon — bitta qator, migratsiya bitta; filtr qo'lda yozilmaydi, unutilmaydi | Har do'konga alohida baza yoki sxema — 100 ta do'konda 100 ta migratsiya |
| Q3 | REST + OpenAPI, "avval kontrakt" | Frontend backendni kutib qolmaydi; tiplar avtomatik | GraphQL — jamoa uchun yangi |
| Q4 | PostgreSQL + Prisma 7 | Tranzaksiya, qatorni qulflash (`FOR UPDATE`), aniq `Decimal` | MongoDB — tranzaksiya va bog'lanishda zaif |
| Q5 | Access JWT (15 daqiqa, faqat xotirada) + refresh token (httpOnly cookie, 14 kun, bazada hash, har safar almashadi) | XSS bo'lsa ham refresh token o'g'irlanmaydi; xodim bloklansa darhol chiqib ketadi | Tokenni `localStorage`da saqlash |
| Q6 | Pul — butun so'm, `Int` | `Float`da yaxlitlash xatolari bo'ladi; so'mda tiyin ishlatilmaydi | `Float`, `Decimal` |
| Q7 | Miqdor — `Decimal(12,3)` | Tovarlar dona, kg, litr va metrda sotiladi (1,250 kg) | `Float` (0.1 + 0.2 muammosi), faqat butun son |
| Q8 | Qoldiq — **harakatlar jurnali** (`StockMovement`) + tayyor qoldiq (`Stock`), ikkalasi bitta tranzaksiyada | Har o'zgarishning izi bor (kim, qachon, qaysi hujjat); qoldiqni tez o'qiymiz | Faqat `Stock` — xato qayerdan kelganini topib bo'lmaydi |
| Q9 | Tannarx — o'rtacha og'irlikli (kirimda qayta hisoblanadi) | Oddiy va foyda hisobi uchun yetarli | FIFO partiyalar — jamoa uchun murakkab |
| Q10 | Vaqt bazada UTC, ekranda Asia/Tashkent (UTC+5) | Hisobotda kun chegarasi aniq | Mahalliy vaqtni bazaga yozish |
| Q11 | UI — Ant Design 6 + o'z temasi; kassa ekrani alohida to'liq ekran layout | Jadval va formalar tayyor; kassada tezlik va katta tugmalar kerak | Komponentlarni noldan yozish |
| Q12 | Onlayn vitrina — o'sha React ilovaning ochiq sahifasi `/s/:slug`; Telegram'da xuddi shu sahifa Mini App bo'lib ochiladi | Bitta kod ikki joyda ishlaydi | Alohida Next.js sayt yoki alohida bot-do'kon |
| Q13 | Telegram — **bitta platforma boti** (grammy, long polling) | Do'kon egasi bot yaratib, token bilan ovora bo'lmaydi | Har do'konga alohida bot |
| Q14 | Real vaqt yo'q: buyurtmalar va dashboard 30–60 soniyada o'zi yangilanadi (polling) | Oddiy va ishonchli | WebSocket — MVP uchun ortiqcha |
| Q15 | Interfeys tili — o'zbek (lotin) | Do'kon xodimlari va xaridorlar uchun | i18n — T-02 da rus tili kerak bo'lsa, 30.12 gacha qayta ko'riladi |

Ataylab ishlatmaymiz: mikroservis, Kubernetes, Redis, GraphQL, SSR (Next.js), WebSocket, navbat (queue) tizimlari.

## 3. Tizim sxemasi

```mermaid
flowchart LR
    subgraph Server["VPS (Docker Compose)"]
      W["web: Nginx<br/>landing + SPA + /api proksi"]
      B["backend: NestJS<br/>REST API :3000<br/>+ Telegram bot + cron"]
      DB[("db: PostgreSQL")]
      F[["uploads volume<br/>tovar rasmlari"]]
      W -->|"/api"| B
      B --> DB
      B --> F
    end
    E[Do'kon egasi] -->|HTTPS| W
    K[Kassir] -->|HTTPS| W
    O[Omborchi] -->|HTTPS| W
    X[Xaridor] -->|"HTTPS /s/:slug"| W
    SA[Super-admin] -->|HTTPS| W
    B <-->|"polling, xabarlar"| TG[Telegram Bot API]
    X -.->|"Mini App"| TG
    BK["cron: kunlik backup"] -.-> DB
    BK -.-> F
```

So'rov yo'li: brauzer → `https://<domen>/api/...` → Nginx → backend → Prisma → PostgreSQL.

Nginx'da: `/` — landing (statik, `landing/`), `/api` — backend, qolgan hamma yo'l (`/login`, `/pos`, `/s/...`, `/assets/...`) — React SPA. Lokalda Vite (`:5173`) `/api` so'rovlarini `localhost:3000` ga proksi qiladi.

## 4. Backend modullari va egalari

| Modul (papka) | Nima qiladi | Jadvallar (yozadi) | Egasi | Tasklar |
| --- | --- | --- | --- | --- |
| `config/`, `prisma/`, `health/` | Skelet, env tekshiruvi | — | Ilyos | T-01 |
| `common/` | Xato formati, pul va miqdor utilitlari, raqamlash, idempotentlik | StoreCounter | Muhammadali | T-06 |
| `auth/` | Login, ro'yxatdan o'tish, sessiyalar, guard'lar, tenant konteksti, filial ruxsati | RefreshToken, Store (yaratish), User (OWNER) | Jahongir (T-11), Muhammadali (T-12, T-13) | T-11, T-12, T-13 |
| `audit/` | `AuditService.log()` | AuditLog | Muhammadali | T-13 |
| `plans/` | Tariflar, limitlar | — (Store.plan ni o'qiydi) | Behruzbek | T-26 |
| `admin/` | Super-admin: do'konlar, tarif berish, bloklash | SubscriptionPayment, Store (plan, status) | Behruzbek | T-43 |
| `telegram/` | Bot, xodimni ulash, xabarlar, kunlik hisobot, Mini App tekshiruvi | TelegramLinkCode, User.telegramChatId | Behruzbek | T-57 |
| `users/` | Xodimlar | User | Jahongir | T-16 |
| `store/` | Filiallar va do'kon sozlamalari | Branch, Store (sozlamalar) | Jahongir | T-17 |
| `customers/` | Mijozlar, qarz, qarz to'lovlari | Customer, CustomerPayment | Jahongir | T-28, T-35 |
| `suppliers/` | Yetkazib beruvchilar va ularga to'lovlar | Supplier, SupplierPayment | Jahongir | T-28, T-35 |
| `expenses/` | Xarajatlar | ExpenseCategory, Expense | Jahongir | T-47 |
| `reports/` | Hisobotlar, dashboard, Excel | — (faqat o'qiydi) | Jahongir | T-48, T-61 |
| `catalog/` | Toifalar, tovarlar, rasm, Excel import | Category, Product | Husanjon | T-14, T-44 |
| `stock/` | Qoldiq, harakatlar, kirim, hisobdan chiqarish, inventarizatsiya, ko'chirish | Stock, StockMovement, StockReceipt(+Item), WriteOff, Inventory(+Item), StockTransfer | Husanjon | T-27, T-32, T-45 |
| `orders/` | Onlayn buyurtmalar va vitrina ochiq API | Order, OrderItem | Husanjon | T-58, T-59 |
| `shifts/` | Kassa smenasi | Shift | Muhammadali | T-15, T-60 |
| `sales/` | Sotuv, chek, qaytarish | Sale, SaleItem, SaleReturn(+Item) | Muhammadali | T-33, T-34, T-46, T-60 |

**Modullar o'rtasidagi qoidalar:**

1. Har modul **faqat o'z jadvallariga yozadi**. Boshqa modul ma'lumotini o'zgartirish kerak bo'lsa, o'sha modul service'ining metodini chaqiradi. Masalan, sotuv qoldiqni o'zi kamaytirmaydi — `StockService.apply(tx, ...)` ni chaqiradi, ikkalasi bitta tranzaksiyada.
2. **Qoldiqqa (`Stock`, `StockMovement`) faqat `StockService` yozadi.** Sotuv, qaytarish, buyurtma — hammasi shu orqali.
3. **O'qish** uchun boshqa modul jadvaliga Prisma orqali so'rov yozish mumkin (masalan, `reports` hamma jadvalni o'qiydi, `shifts` smena kassasini hisoblash uchun to'lovlarni o'qiydi).
4. Modullar orasidagi metodlar (4.1-jadval) **stub** sifatida oldinroq yoziladi: imzo tayyor, ichi vaqtincha oddiy. Shunda ikki dasturchi bir-birini kutmaydi.

### 4.1 Modullar orasidagi interfeyslar

| Metod | Kim yozadi | Kim ishlatadi | Stub muddati |
| --- | --- | --- | --- |
| `common/money.ts`: `lineAmount(price, qty)`, `percentOf(amount, percent)`; `common/quantity.ts`: `assertQuantity(unit, qty)`, `toNumber(decimal)`; `common/counters.ts`: `nextNumber(tx, storeId, key)`; `@IdempotencyKey()` | Muhammadali (T-06) | hamma | 23.12 |
| `TenantPrismaService` (`this.db`), `@CurrentUser()`, `@Roles()`, `BranchAccessService.assertBranch(user, branchId)` | Muhammadali (T-13) | hamma modullar | 30.12 (stub: oddiy Prisma, `storeId` qo'lda) |
| `AuditService.log(entry, tx?)` | skelet, Muhammadali (T-13) | hamma modullar | 20.12 |
| `CatalogService.getForSale(productIds)` → `{ id, name, unit, salePrice, costPrice, isActive, showOnline }[]` | Husanjon (T-14) | sales, orders | 26.12 |
| `ShiftService.getOpenShift(userId, branchId)`, `requireOpenShift(user, branchId)` → `Shift` yoki `422 SHIFT_REQUIRED` | Muhammadali (T-15) | sales, customers, suppliers, expenses, orders | 26.12 |
| `StockService.apply(tx, movement)` → yangi qoldiq; `getAvailable(branchId, productIds)` | Husanjon (T-27) | sales, orders | 31.12 |
| `CustomersService.findOrCreateByPhone(tx, { fullName, phone })`, `getDebt(customerId, tx?)`, `assertCanTakeDebt(tx, customerId, amount)` | Jahongir (T-28) | sales, orders | 31.12 |
| `PlanLimitsService.assertCanAdd(storeId, resource, tx?)`, `assertFeature(storeId, 'onlineOrders')` | Behruzbek (T-26) | store, users, catalog, orders | 04.01 |
| `StockService.reserve(tx, branchId, items)`, `release(tx, branchId, items)` | Husanjon (T-59) | orders | 19.01 |
| `NotificationsService.notifyNewOrder(orderId)`, `notifyOrderStatus(orderId)`; `TelegramService.verifyInitData(initData)` → `{ telegramUserId }` yoki `null` | Behruzbek (T-57) | orders | 19.01 (stub: faqat log) |
| `SalesService.createFromOrder(tx, order, payments, user)` → `Sale` | Muhammadali (T-60) | orders | 21.01 |

### 4.2 Backend papkalari

```
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── prisma.config.ts
├── test/                      # e2e testlar (supertest): tenant, rollar, parallel sotuv
└── src/
    ├── main.ts                # prefiks /api, ValidationPipe, Swagger /api/docs, helmet
    ├── app.module.ts
    ├── config/                # env tekshiruvi (zod)
    ├── prisma/                # PrismaService (xom) va TenantPrismaService (storeId filtri bilan)
    ├── common/
    │   ├── decorators/        # @Public, @Roles, @CurrentUser, @IdempotencyKey
    │   ├── guards/            # JwtAuthGuard, RolesGuard
    │   ├── filters/           # yagona xato formati; Prisma xatolari → 404/409
    │   ├── dto/               # PaginationQueryDto, Paginated<T>, DateRangeDto
    │   ├── errors.ts          # ErrorCode ro'yxati (api.md, 2-bo'lim)
    │   ├── money.ts           # lineAmount, percentOf
    │   ├── quantity.ts        # birlik bo'yicha miqdor tekshiruvi, Decimal ↔ number
    │   ├── counters.ts        # do'kon ichidagi ketma-ket raqamlar
    │   ├── password.ts        # bcrypt
    │   ├── phone.ts           # +998 normallashtirish
    │   └── time.ts            # Toshkent kuni chegaralari
    ├── auth/  audit/  plans/  admin/  telegram/
    ├── users/  store/  customers/  suppliers/  expenses/  reports/
    ├── catalog/  stock/  orders/
    ├── shifts/  sales/
    └── health/
```

Har modul ichida: `x.module.ts`, `x.controller.ts`, `x.service.ts`, `dto/`, `x.service.spec.ts`.

- **Controller** yupqa: DTO bilan tekshiradi, rolni belgilaydi, service'ni chaqiradi. Biznes logika controller'da bo'lmaydi.
- **Prisma faqat service ichida** ishlatiladi. Do'kon ma'lumoti uchun doim `TenantPrismaService` (10.1). Xom `PrismaService` faqat `auth`, `admin`, `orders` (ochiq vitrina) va `telegram` modullarida, `storeId` aniq yozilgan holda.
- Bir nechta jadvalga yoziladigan amal (sotuv, kirimni o'tkazish, qaytarish) — **bitta tranzaksiyada** (`$transaction`).

## 5. Frontend tuzilmasi va sahifalar

```
frontend/src/
├── main.tsx
├── app/
│   ├── router.tsx         # barcha yo'llar, lazy sahifalar, rol himoyasi
│   ├── providers.tsx      # QueryClient, AntD ConfigProvider (tema, uz_UZ), AuthProvider, BranchProvider
│   ├── menu.ts            # menyu va ruxsatlar uchun yagona ro'yxat
│   └── theme.ts           # UI kit tokenlari (T-09)
├── api/
│   ├── client.ts          # axios: baseURL "/api", token qo'shadi, 401 → refresh → qayta urinadi
│   ├── schema.d.ts        # openapi-typescript generatsiya qiladi (qo'lda tahrirlanmaydi)
│   └── <modul>.ts         # har modul uchun so'rovlar va React Query hook'lari
├── auth/                  # AuthProvider, useAuth, RequireAuth, RequireRole
├── branch/                # BranchProvider, useBranch() — joriy filial
├── layouts/               # MainLayout (menyu), PosLayout (to'liq ekran), PublicLayout (vitrina), AuthLayout
├── components/            # umumiy: PageHeader, PhoneInput, MoneyText, MoneyInput, QuantityInput,
│                          # ProductSelect, CustomerSelect, SupplierSelect, BranchSelect, DateRangeFilter,
│                          # StatusTag, EmptyState, ErrorState, ConfirmButton
├── features/
│   ├── receipt/           # chekni yashirin iframe orqali chop etish (58/80 mm)
│   └── scanner/           # useBarcodeScanner — skanerdan kelgan kodni ushlash
├── pages/                 # modul bo'yicha sahifalar
└── lib/                   # format.ts (pul, miqdor, telefon, sana), dayjs.ts (Toshkent), labels.ts (holat nomlari va ranglari)
```

**Qoidalar:**

- Serverdan keladigan ma'lumot — faqat TanStack Query (`useQuery`, `useMutation`). `useEffect` ichida `fetch` yozilmaydi. Redux, Zustand yo'q; global holat faqat `AuthContext` va `BranchContext`.
- Query kalitlari: `['products', { branchId, search, page }]`, `['sales', { shiftId }]`. Mutatsiyadan keyin tegishli kalitlar `invalidateQueries` qilinadi.
- Formalar — AntD Form, xato matnlari o'zbekcha.
- Har sahifada 4 holat bo'ladi: yuklanmoqda (Skeleton), bo'sh (EmptyState), xato (ErrorState + "Qayta urinish"), ma'lumot.
- Pul, miqdor, sana va telefon faqat `lib/format.ts` orqali ko'rsatiladi. Holat nomlari va ranglari faqat `lib/labels.ts` da. Komponentda rang kodi (`#...`) yozilmaydi — faqat tema tokenlari.
- **Joriy filial:** CASHIER va STOREKEEPER uchun doim o'z filiali. OWNER va MANAGER uchun header'dagi filial tanlagichdan (T-36); ro'yxat va hisobotlarda "Hamma filiallar" ham bor. Sahifalar filialni faqat `useBranch()` dan oladi.

### 5.1 Sahifalar

| Yo'l | Sahifa | Kimga ochiq | Egasi | Task |
| --- | --- | --- | --- | --- |
| `/login` | Kirish | kirmaganlar | Dalerjon | T-18 |
| `/register` | Do'kon ochish (ro'yxatdan o'tish) | kirmaganlar | Dalerjon | T-18 |
| `/change-password` | Parolni almashtirish | hamma | Dalerjon | T-18 |
| `/` (SPA ichida) | Rolga qarab yo'naltirish | hamma | Dalerjon | T-07 |
| `/dashboard` | Bosh sahifa | OWNER, MANAGER | Umidjon | T-66 |
| `/pos` | Kassa (to'liq ekran) | OWNER, MANAGER, CASHIER | Niginaxon | T-21, T-37, T-38, T-64 |
| `/pos/shift` | Smenani ochish va yopish | OWNER, MANAGER, CASHIER | Niginaxon | T-30 |
| `/sales`, `/sales/:id` | Sotuvlar tarixi, chek, qaytarish | OWNER, MANAGER; CASHIER — o'z smenalari | Niginaxon | T-38, T-52 |
| `/products` | Tovarlar (qo'shish va tahrir — drawer) | hamma (tahrir: OWNER, MANAGER, STOREKEEPER) | Husanjon | T-20 |
| `/categories` | Toifalar | OWNER, MANAGER, STOREKEEPER | Husanjon | T-20 |
| `/products/import` | Excel'dan import | OWNER, MANAGER | Muhammad Majidov | T-51 |
| `/stock` | Qoldiq | hamma | Husanjon | T-29 |
| `/stock/movements` | Harakatlar tarixi | OWNER, MANAGER, STOREKEEPER | Husanjon | T-29 |
| `/receipts`, `/receipts/:id` | Kirim (prixod) | OWNER, MANAGER, STOREKEEPER | Husanjon | T-29 |
| `/write-offs` | Hisobdan chiqarish | OWNER, MANAGER, STOREKEEPER | Muhammad Majidov | T-50 |
| `/inventories`, `/inventories/:id` | Inventarizatsiya | OWNER, MANAGER, STOREKEEPER | Muhammad Majidov | T-50 |
| `/transfers` | Filiallararo ko'chirish | OWNER, MANAGER, STOREKEEPER | Muhammad Majidov | T-51 |
| `/customers`, `/customers/:id` | Mijozlar, qarz daftar | OWNER, MANAGER, CASHIER | Jahongir | T-39, T-53 |
| `/suppliers`, `/suppliers/:id` | Yetkazib beruvchilar | OWNER, MANAGER, STOREKEEPER | Jahongir | T-39, T-53 |
| `/expenses` | Xarajatlar | OWNER, MANAGER; CASHIER — smenasidan | Umidjon | T-54 |
| `/reports` | Hisobotlar (foyda — faqat OWNER) | OWNER, MANAGER | Umidjon | T-65 |
| `/orders` | Onlayn buyurtmalar | OWNER, MANAGER, CASHIER | Dalerjon | T-62 |
| `/staff` | Xodimlar | OWNER, MANAGER | Dalerjon | T-19 |
| `/settings` | Do'kon, filiallar, chek, onlayn savdo, tarif | OWNER (MANAGER — ko'radi) | Dalerjon | T-19, T-36 |
| `/profile` | Profil, Telegram'ni ulash | hamma | Dalerjon | T-36, T-62 |
| `/admin`, `/admin/stores/:id` | Super-admin paneli | SUPER_ADMIN | Dalerjon | T-49 |
| `/s/:slug` | Onlayn vitrina (mobil, Telegram Mini App) | Public | Muhammad Majidov | T-63 |
| `/s/:slug/orders/:token` | Buyurtma holati | Public | Muhammad Majidov | T-63 |
| `/` (domen ildizi) | Landing (statik, `landing/` papkasi) | Public | Muhammad Tovboyev | T-68 |
| `/dev/components` | Komponentlar vitrini (faqat lokal) | — | Niginaxon | T-22 |
| `*` | 404 va 403 sahifalari | — | Dalerjon | T-07 |

Kirgandan keyin yo'naltirish: OWNER, MANAGER → `/dashboard`; CASHIER → `/pos`; STOREKEEPER → `/stock`; SUPER_ADMIN → `/admin`.

## 6. Ma'lumotlar modeli

31 ta jadval. To'liq Prisma sxemasini Husanjon T-05 da shu bo'lim asosida yozadi.

```mermaid
erDiagram
    Store ||--o{ Branch : "filiallar"
    Store ||--o{ User : "xodimlar"
    Store ||--o{ SubscriptionPayment : "tarif to'lovlari"
    User ||--o{ RefreshToken : "sessiyalar"
    Category |o--o{ Product : "toifa"
    Product ||--o{ Stock : "filialdagi qoldiq"
    Branch ||--o{ Stock : "qoldiq"
    Product ||--o{ StockMovement : "harakatlar"
    Supplier |o--o{ StockReceipt : "kirimlar"
    StockReceipt ||--o{ StockReceiptItem : "qatorlar"
    Supplier ||--o{ SupplierPayment : "to'lovlar"
    Inventory ||--o{ InventoryItem : "sanalgan"
    Branch ||--o{ Shift : "smenalar"
    User ||--o{ Shift : "kassir"
    Shift ||--o{ Sale : "sotuvlar"
    Customer |o--o{ Sale : "xaridor"
    Sale ||--o{ SaleItem : "qatorlar"
    Sale ||--o{ SaleReturn : "qaytarishlar"
    SaleReturn ||--o{ SaleReturnItem : "qatorlar"
    Customer ||--o{ CustomerPayment : "qarz to'lovlari"
    ExpenseCategory ||--o{ Expense : "xarajatlar"
    Order ||--o{ OrderItem : "qatorlar"
    Order |o--o| Sale : "yakunlanganda"
```

ER diagrammada `storeId` bog'lanishlari ko'rsatilmagan — ular Store'dan tashqari hamma jadvalda bor.

**Umumiy qoidalar:**

- Hamma `id` — `Int`, autoincrement.
- **Store'dan tashqari har jadvalda `storeId`** (`Int`, indeksli). Bola jadvallarda ham (`SaleItem`, `OrderItem` va hokazo) — tenant filtri hamma joyda bir xil ishlashi uchun. Faqat `User.storeId` va `AuditLog.storeId` bo'sh bo'lishi mumkin (SUPER_ADMIN), `RefreshToken`da yo'q (foydalanuvchi orqali bog'langan).
- Do'konga tegishli unique kalitlar doim `storeId` bilan: `@@unique([storeId, barcode])`, `@@unique([storeId, number])`.
- Vaqt maydonlari `DateTime` (UTC). Faqat sana kerak bo'lsa (`spentAt`) — `@db.Date`.
- Pul — `Int` (so'm). Foiz — `Int` (0–100). Miqdor — `Decimal @db.Decimal(12, 3)`.
- Hujjat raqami (`number`) — do'kon ichida ketma-ket, `StoreCounter` orqali (7.1). Ekranda `№ 128`.
- Hech narsa jismoniy o'chirilmaydi: tovar va xodim nofaol qilinadi, hujjat `CANCELLED` bo'ladi, sotuv qaytarish bilan to'g'rilanadi, xarajat bekor qilinadi.
- `createdAt` (`@default(now())`) va `updatedAt` (`@updatedAt`) — o'zgaradigan jadvallarda.

### 6.1 Enum'lar

| Enum | Qiymatlar |
| --- | --- |
| `Role` | `SUPER_ADMIN` (platforma), `OWNER` (do'kon egasi), `MANAGER` (boshqaruvchi), `CASHIER` (kassir), `STOREKEEPER` (omborchi) |
| `StoreStatus` | `ACTIVE`, `BLOCKED` |
| `PlanCode` | `FREE`, `STANDARD`, `BUSINESS` |
| `Unit` | `PIECE` (dona), `KG` (kg), `LITER` (litr), `METER` (metr) |
| `MovementType` | `RECEIPT` (kirim), `SALE` (sotuv), `RETURN` (qaytdi), `WRITE_OFF` (hisobdan chiqarildi), `ADJUSTMENT` (inventarizatsiya farqi), `TRANSFER_OUT`, `TRANSFER_IN` (ko'chirish) |
| `DocStatus` | `DRAFT` (qoralama), `POSTED` (o'tkazilgan), `CANCELLED` (bekor qilingan) — kirim va inventarizatsiya uchun |
| `ShiftStatus` | `OPEN`, `CLOSED` |
| `PaymentMethod` | `CASH` (naqd), `CARD` (karta/terminal), `TRANSFER` (o'tkazma: Click, Payme, bank) |
| `RefundMethod` | `CASH`, `CARD`, `TRANSFER`, `DEBT` (mijoz qarzidan ayiriladi) |
| `SaleSource` | `POS` (kassa), `ONLINE` (onlayn buyurtmadan) |
| `OrderStatus` | `NEW` (yangi), `CONFIRMED` (tasdiqlandi), `READY` (tayyor), `COMPLETED` (topshirildi), `CANCELLED` (bekor qilindi) |
| `OrderSource` | `WEB` (vitrina), `TELEGRAM` (Mini App) |
| `DeliveryType` | `PICKUP` (olib ketadi), `DELIVERY` (yetkazib berish) |

### 6.2 Jadvallar

`?` — maydon bo'sh bo'lishi mumkin. Hamma jadvalda `storeId` borligi qayta yozilmaydi.

**Store** — do'kon (tenant)

| Maydon | Tip | Izoh |
| --- | --- | --- |
| name | String | "Baraka market" |
| slug | String, unique | Vitrina manzili: `/s/baraka-market`. Faqat `a-z`, `0-9`, `-`; 3–40 belgi |
| phone | String? | Vitrina va chekda |
| address | String? | |
| status | StoreStatus = ACTIVE | `BLOCKED` — hech kim kira olmaydi, vitrina yopiq |
| blockedReason | String? | |
| plan | PlanCode = STANDARD | Ro'yxatdan o'tganda 14 kunlik sinov (7.2) |
| planExpiresAt | DateTime? | O'tib ketsa — `FREE` limitlari amal qiladi |
| allowNegativeStock | Boolean = false | `true` — qoldiq yetmasa ham sotish mumkin |
| cashierMaxDiscountPercent | Int = 5 | Kassir beradigan chegirma chegarasi |
| receiptWidth | Int = 80 | 58 yoki 80 (mm) |
| receiptFooter | String? | "Xaridingiz uchun rahmat!" |
| onlineOrdersEnabled | Boolean = false | Vitrina buyurtma qabul qiladimi |
| onlineBranchId | Int? → Branch | Vitrina qoldig'i va buyurtmalar shu filialdan |
| deliveryEnabled | Boolean = false | |
| deliveryFee | Int = 0 | Yetkazib berish narxi |
| minOrderAmount | Int = 0 | Eng kam buyurtma summasi |

**Branch** — filial: `name` (unique(storeId, name)), `address?`, `phone?`, `isActive` (Boolean = true).

**User** — xodim

| Maydon | Tip | Izoh |
| --- | --- | --- |
| storeId | Int? → Store | SUPER_ADMIN'da `null` |
| fullName | String | "Aliyev Jasur" |
| phone | String, unique | **Login** — butun platforma bo'yicha unique. `+998901234567` |
| passwordHash | String | bcrypt. API javobida hech qachon qaytmaydi |
| role | Role | Bitta xodim — bitta rol |
| branchId | Int? → Branch | CASHIER va STOREKEEPER uchun majburiy; `null` — hamma filiallar |
| isActive | Boolean = true | `false` — bloklangan |
| mustChangePassword | Boolean = false | Ega yaratgan xodimda `true` |
| telegramChatId | String? | Xabarlar uchun (OWNER, MANAGER) |
| lastLoginAt | DateTime? | |

**RefreshToken** — `userId`, `tokenHash` (String, unique, SHA-256), `expiresAt`, `revokedAt?`, `replacedById?`, `userAgent?`, `ip?`, `createdAt`.

**TelegramLinkCode** — `userId`, `codeHash` (unique), `expiresAt` (10 daqiqa), `usedAt?`.

**SubscriptionPayment** — tarif to'lovi (super-admin yozadi): `plan`, `months` (1–12), `amount` (Int), `note?`, `createdById` → User, `createdAt`.

**StoreCounter** — `key` (String: `SALE`, `RETURN`, `RECEIPT`, `WRITE_OFF`, `INVENTORY`, `TRANSFER`, `ORDER`), `value` (Int). `@@id([storeId, key])`.

**Category** — `name` (unique(storeId, name)), `sortOrder` (Int = 0), `isActive`.

**Product** — tovar

| Maydon | Tip | Izoh |
| --- | --- | --- |
| categoryId | Int? → Category | |
| name | String | "Coca-Cola 1,5 l". Index(storeId, name) |
| barcode | String? | unique(storeId, barcode). EAN-13, EAN-8 yoki ichki kod |
| sku | String? | Ichki artikul, unique(storeId, sku) |
| unit | Unit = PIECE | |
| salePrice | Int | Sotuv narxi, ≥ 0 |
| costPrice | Int = 0 | **O'rtacha tannarx**, kirimda avtomatik hisoblanadi (7.4). Qo'lda o'zgartirilmaydi |
| minStock | Decimal? | "Kam qoldi" chegarasi |
| showOnline | Boolean = false | Vitrinada ko'rinadimi |
| description | String? | Vitrina uchun |
| imageKey | String? | Rasm fayli nomi (diskda), 7.3 |
| isActive | Boolean = true | O'chirilmaydi, nofaol qilinadi |

**Stock** — filialdagi qoldiq: `branchId`, `productId`, `quantity` (Decimal = 0), `reserved` (Decimal = 0, onlayn buyurtmalar uchun band), `updatedAt`. unique(branchId, productId). Qatori yo'q — qoldiq 0.

**StockMovement** — qoldiq harakati (jurnal)

| Maydon | Tip | Izoh |
| --- | --- | --- |
| branchId, productId | Int | |
| type | MovementType | |
| quantity | Decimal | **Ishorali**: `+` kirdi, `−` chiqdi |
| balanceAfter | Decimal | Shu filialdagi qoldiq harakatdan keyin |
| unitCost | Int? | Kirimda — kirim narxi; sotuv va qaytarishda — o'sha paytdagi tannarx |
| refType | String | `RECEIPT`, `SALE`, `RETURN`, `WRITE_OFF`, `INVENTORY`, `TRANSFER` |
| refId | Int | Hujjat id'si |
| userId | Int → User | |
| createdAt | DateTime | |
| | index(storeId, productId, createdAt), index(refType, refId) | |

Jurnal yozuvi hech qachon o'zgarmaydi va o'chirilmaydi.

**Supplier** — yetkazib beruvchi: `name` (unique(storeId, name)), `phone?`, `note?`, `isActive`.

**StockReceipt** — kirim (prixod) hujjati

| Maydon | Tip | Izoh |
| --- | --- | --- |
| branchId | Int → Branch | Qaysi filialga kirdi |
| number | Int | unique(storeId, number) |
| supplierId | Int? → Supplier | |
| status | DocStatus = DRAFT | |
| total | Int = 0 | Σ qatorlar `amount` |
| note | String? | |
| createdById | Int → User | |
| postedAt, postedById | DateTime?, Int? | O'tkazilganda |

**StockReceiptItem** — `receiptId`, `productId`, `quantity` (Decimal), `unitCost` (Int), `amount` (Int, `lineAmount(unitCost, quantity)`).

**SupplierPayment** — yetkazib beruvchiga to'lov: `supplierId`, `branchId`, `amount` (> 0), `method` (PaymentMethod), `shiftId?` (kassadan naqd berilgan bo'lsa), `note?`, `createdById`, `createdAt`.

**WriteOff** — hisobdan chiqarish hujjati: `branchId`, `number`, `reason` (String: "Muddati o'tgan", "Singan" …), `createdById`, `createdAt`. Qatorlari — `StockMovement` (`refType = WRITE_OFF`).

**Inventory** — inventarizatsiya: `branchId`, `number`, `status` (DocStatus = DRAFT), `categoryId?` (faqat shu toifa sanaladi), `note?`, `createdById`, `postedAt?`, `postedById?`.

**InventoryItem** — `inventoryId`, `productId`, `countedQty` (Decimal?, sanalgan), `expectedQty` (Decimal?, yakunlash paytidagi qoldiq), `difference` (Decimal?). unique(inventoryId, productId).

**StockTransfer** — ko'chirish: `number`, `fromBranchId`, `toBranchId`, `note?`, `createdById`, `createdAt`. Qatorlari — `StockMovement` (`TRANSFER_OUT` va `TRANSFER_IN`, `refType = TRANSFER`).

**Shift** — kassa smenasi

| Maydon | Tip | Izoh |
| --- | --- | --- |
| branchId | Int → Branch | |
| cashierId | Int → User | |
| status | ShiftStatus = OPEN | Bitta kassirda bir vaqtda bitta ochiq smena (6.3) |
| openedAt | DateTime = now | |
| openingCash | Int | Kassadagi boshlang'ich naqd |
| closedAt | DateTime? | |
| expectedCash | Int? | Yopishda hisoblanadi (7.6) |
| closingCash | Int? | Kassir sanagan naqd |
| difference | Int? | `closingCash − expectedCash` (kamomad manfiy) |
| note | String? | |

**Customer** — mijoz

| Maydon | Tip | Izoh |
| --- | --- | --- |
| fullName | String | |
| phone | String | unique(storeId, phone) |
| note | String? | |
| debtLimit | Int? | `null` — cheklovsiz; `0` — qarzga berilmaydi |
| telegramChatId | String? | Onlayn buyurtmadan kelgan bo'lsa |
| isActive | Boolean = true | |

Qarz bazada **saqlanmaydi**, har safar hisoblanadi (7.9).

**Sale** — sotuv (chek)

| Maydon | Tip | Izoh |
| --- | --- | --- |
| branchId, shiftId, cashierId | Int | Sotuv doim ochiq smenada |
| number | Int | unique(storeId, number) |
| source | SaleSource = POS | |
| orderId | Int?, unique → Order | Onlayn buyurtmadan bo'lsa |
| customerId | Int? → Customer | Qarzga sotilsa majburiy |
| subtotal | Int | Σ qatorlar `amount` |
| discountAmount | Int = 0 | |
| discountReason | String? | Chegirma bo'lsa majburiy |
| deliveryFee | Int = 0 | Faqat `ONLINE` |
| total | Int | `subtotal − discountAmount + deliveryFee` |
| cashAmount, cardAmount, transferAmount, debtAmount | Int = 0 | Yig'indisi **aynan** `total` |
| cashReceived | Int? | Mijoz bergan naqd (chekda qaytimni ko'rsatish uchun) |
| clientRequestId | String?, unique | Idempotentlik kaliti (7.7) |
| createdAt | DateTime | index(storeId, createdAt), index(shiftId), index(customerId) |

**SaleItem** — `saleId`, `productId`, `productName` (nusxa), `unit` (nusxa), `quantity` (Decimal), `unitPrice` (nusxa), `costPrice` (nusxa — foyda uchun), `amount` (Int), `returnedQty` (Decimal = 0).

**SaleReturn** — qaytarish: `branchId`, `saleId`, `shiftId?`, `number`, `cashierId`, `refundMethod` (RefundMethod), `amount` (Int), `reason` (String), `clientRequestId?` (unique), `createdAt`.

**SaleReturnItem** — `returnId`, `saleItemId`, `quantity` (Decimal), `amount` (Int), `costAmount` (Int — foyda hisobi uchun).

**CustomerPayment** — mijozning qarz to'lovi: `customerId`, `branchId`, `shiftId?` (naqd bo'lsa majburiy), `amount` (> 0), `method`, `note?`, `cashierId`, `clientRequestId` (unique), `createdAt`.

**ExpenseCategory** — `name` (unique(storeId, name)), `isActive`. Yangi do'konga avtomatik: Ijara, Kommunal, Oylik, Transport, Boshqa.

**Expense** — xarajat: `branchId`, `categoryId`, `amount` (> 0), `method`, `shiftId?` (kassadan naqd), `spentAt` (`@db.Date`), `note?`, `createdById`, `cancelledAt?`, `cancelReason?`, `createdAt`.

**Order** — onlayn buyurtma

| Maydon | Tip | Izoh |
| --- | --- | --- |
| branchId | Int → Branch | `Store.onlineBranchId` dan |
| number | Int | unique(storeId, number) |
| publicToken | String, unique | UUID — xaridorga holatni ko'rish havolasi |
| source | OrderSource | |
| status | OrderStatus = NEW | |
| customerId | Int? → Customer | Telefon bo'yicha topiladi yoki yaratiladi |
| customerName, customerPhone | String | Buyurtmadagi nusxa |
| telegramChatId | String? | Mini App'dan kelgan bo'lsa |
| deliveryType | DeliveryType | |
| address | String? | `DELIVERY`da majburiy |
| note | String? | |
| subtotal, deliveryFee, total | Int | |
| cancelReason | String? | |
| saleId | Int?, unique | Topshirilganda yaratilgan sotuv |
| confirmedAt, readyAt, completedAt, cancelledAt | DateTime? | |
| handledById | Int? → User | Oxirgi holatni o'zgartirgan xodim |

**OrderItem** — `orderId`, `productId`, `productName`, `unit`, `quantity`, `unitPrice` (buyurtma paytidagi narx), `amount`.

**AuditLog** — `storeId?`, `actorId?`, `action` (String: `CREATE`, `UPDATE`, `STATUS_CHANGE`, `LOGIN`, `LOGIN_FAILED`, `PRICE_CHANGE`, `REFUND`, `PLAN_CHANGE` …), `entity`, `entityId?`, `summary?`, `before?` (Json), `after?` (Json), `ip?`, `createdAt`. Parol, token va hash hech qachon yozilmaydi.

### 6.3 Bazadagi qo'shimcha cheklovlar

Prisma bularni o'zi yaratmaydi. `prisma migrate dev --create-only` bilan migratsiya ochib, SQL'ni qo'lda qo'shasiz:

```sql
-- Bitta kassirda bir vaqtda bitta ochiq smena
CREATE UNIQUE INDEX "shift_one_open_per_cashier" ON "Shift" ("cashierId") WHERE status = 'OPEN';

-- Qoldiq: band qilingan miqdor manfiy bo'lmaydi
ALTER TABLE "Stock" ADD CONSTRAINT "stock_reserved_non_negative" CHECK ("reserved" >= 0);

-- Sotuv: to'lovlar yig'indisi aynan jami summaga teng
ALTER TABLE "Sale" ADD CONSTRAINT "sale_payments_match_total"
  CHECK ("cashAmount" + "cardAmount" + "transferAmount" + "debtAmount" = "total");
ALTER TABLE "Sale" ADD CONSTRAINT "sale_amounts_non_negative"
  CHECK ("cashAmount" >= 0 AND "cardAmount" >= 0 AND "transferAmount" >= 0 AND "debtAmount" >= 0 AND "discountAmount" >= 0);

ALTER TABLE "SaleItem" ADD CONSTRAINT "sale_item_returned_le_sold" CHECK ("returnedQty" <= "quantity");
ALTER TABLE "Product" ADD CONSTRAINT "product_price_non_negative" CHECK ("salePrice" >= 0 AND "costPrice" >= 0);
ALTER TABLE "CustomerPayment" ADD CONSTRAINT "customer_payment_positive" CHECK ("amount" > 0);
ALTER TABLE "SupplierPayment" ADD CONSTRAINT "supplier_payment_positive" CHECK ("amount" > 0);
ALTER TABLE "Expense" ADD CONSTRAINT "expense_positive" CHECK ("amount" > 0);
ALTER TABLE "Store" ADD CONSTRAINT "store_discount_range" CHECK ("cashierMaxDiscountPercent" BETWEEN 0 AND 100);
```

`Stock.quantity` ga `>= 0` cheklovi **qo'yilmaydi**: `allowNegativeStock = true` bo'lgan do'konda qoldiq manfiy bo'lishi mumkin. Manfiy qoldiqni taqiqlash service'da (7.4).

Prisma bu cheklovlarni bilmaydi. Har yangi migratsiya SQL'ini commit'dan oldin o'qing: unda shu cheklovlar yoki indekslar uchun `DROP CONSTRAINT` / `DROP INDEX` paydo bo'lsa, o'sha qatorlarni olib tashlang va Behruzbekka ayting.

## 7. Biznes qoidalar

### 7.1 Do'kon (tenant) va raqamlash

- **Ro'yxatdan o'tish** (`POST /api/auth/register`) bitta tranzaksiyada: `Store` (slug nomdan avtomatik: "Baraka market" → `baraka-market`, band bo'lsa `baraka-market-2`) → "Asosiy filial" (`Branch`) → OWNER (`User`, `mustChangePassword = false`) → 5 ta xarajat toifasi → `plan = STANDARD`, `planExpiresAt = hozir + 14 kun` (sinov). Javobda darhol token — ega kirgan holda ish boshlaydi.
- Telefon platforma bo'yicha unique: bitta raqam bilan ikki do'kon ochib bo'lmaydi (`409 PHONE_TAKEN`). Ikkinchi do'kon kerak bo'lsa — boshqa raqam (MVP).
- `Store.status = BLOCKED` bo'lsa: login `403 STORE_BLOCKED`, ochiq sessiyalarning keyingi so'rovi ham `403`, vitrina "Do'kon vaqtincha yopiq".
- **Raqamlash:** chek, kirim, buyurtma va boshqa hujjat raqamlari har do'konda 1 dan boshlanadi. `nextNumber(tx, storeId, 'SALE')` — bitta SQL: `INSERT ... ON CONFLICT ("storeId", "key") DO UPDATE SET value = "StoreCounter".value + 1 RETURNING value`. Hujjat yaratilayotgan tranzaksiyaning ichida chaqiriladi, shuning uchun raqam bo'shliqsiz va takrorlanmaydi.

### 7.2 Tariflar va limitlar

Taxminiy jadval — narx va limitlarni Ilyos T-03 da tasdiqlaydi. Qiymatlar `plans/plans.ts` da bitta joyda.

| | FREE | STANDARD | BUSINESS |
| --- | --- | --- | --- |
| Oylik narx | 0 | 149 000 so'm | 349 000 so'm |
| Filiallar | 1 | 2 | 10 |
| Faol xodimlar (ega bilan) | 2 | 8 | 50 |
| Faol tovarlar | 200 | 5 000 | 50 000 |
| Onlayn vitrina va Telegram buyurtma | — | ✅ | ✅ |
| Excel import | — | ✅ | ✅ |

- **Amaldagi tarif:** `planExpiresAt` o'tmagan bo'lsa — `plan`; o'tgan bo'lsa — `FREE`. Hisoblash faqat `PlanLimitsService.getEffectivePlan(store)` da.
- Limitga yetganda yangi qo'shish `422 PLAN_LIMIT_REACHED` (`details: { resource, limit, plan }`). Mavjud ma'lumot **hech qachon o'chirilmaydi** va bloklanmaydi: tarif tushsa ham sotuv, kirim davom etadi, faqat yangi qo'shish to'xtaydi.
- Tarif `FREE` ga tushsa, `onlineOrdersEnabled` amalda o'chadi (vitrina "buyurtma qabul qilinmaydi"), sozlama qiymati saqlanadi.
- Tarifni faqat SUPER_ADMIN o'zgartiradi (`POST /api/admin/stores/:id/plan`): to'lov yoziladi, `planExpiresAt` = max(hozir, eski muddat) + N oy. Onlayn to'lov MVP'da yo'q.

### 7.3 Tovar va miqdor

- **Miqdor qoidasi** (`assertQuantity`): `PIECE` — faqat butun son; `KG`, `LITER`, `METER` — 3 xonagacha kasr. Har doim `0 < qty ≤ 99 999`. Buzilsa — `422 INVALID_QUANTITY`.
- **Qator summasi:** `amount = lineAmount(unitPrice, quantity) = round(unitPrice × quantity)` (yarim — yuqoriga). Hisob `Decimal` bilan, `Float` bilan emas: `1,255 kg × 12 990 = 16 302,45 → 16 302`.
- **Shtrix-kod** do'kon ichida unique (`409 BARCODE_TAKEN`). Shtrix-kodi yo'q tovarga tizim ichki EAN-13 beradi: `200` + tovar id'si (9 xona, nollar bilan) + nazorat raqami.
- Narx o'zgarsa — `AuditLog` (`PRICE_CHANGE`, eski va yangi narx). Eski cheklar o'zgarmaydi: sotuvda nom va narx **nusxalanadi**.
- **Rasm:** JPEG, PNG yoki WEBP, ≤ 3 MB, tur birinchi baytlardan tekshiriladi. Diskda tasodifiy nom (`imageKey`). Tovar rasmlari maxfiy emas — vitrina uchun ochiq beriladi (`GET /api/public/images/:key`).
- **Excel import** (`.xlsx`, ≤ 2 MB, ≤ 5 000 qator): ustunlar — Nomi, Shtrix-kod, Toifa, Birlik, Sotuv narxi, Kam qolgan chegarasi. Avval `dryRun=true` — qaysi qator yaratiladi, yangilanadi yoki xato. Shtrix-kodi bor tovar topilsa — yangilanadi, yo'q bo'lsa — yaratiladi. Toifa nomi topilmasa — yaratiladi. Qoldiq import qilinmaydi — u kirim orqali.

### 7.4 Qoldiq va tannarx

```
qoldiq(filial, tovar)   = Stock.quantity          = Σ StockMovement.quantity
bo'sh (sotsa bo'ladi)   = Stock.quantity − Stock.reserved
```

- Qoldiqni o'zgartiradigan **yagona yo'l** — `StockService.apply(tx, { branchId, productId, type, quantity, unitCost?, refType, refId, userId })`. U `Stock` qatorini `SELECT … FOR UPDATE` bilan qulflaydi (yo'q bo'lsa yaratadi), yangi qoldiqni hisoblaydi, `StockMovement` yozadi (`balanceAfter` bilan) va yangi qoldiqni qaytaradi.
- **Manfiy qoldiq:** chiqim (`quantity < 0`) paytida `allowNegativeStock = false` va `bo'sh < |quantity|` bo'lsa — `422 INSUFFICIENT_STOCK` (`details.items: [{ productId, name, available, requested }]`). Hisobdan chiqarish va ko'chirishda bu sozlamadan qat'i nazar manfiyga tushib bo'lmaydi.
- Bir sotuvda bir nechta tovar bo'lsa, qatorlar **`productId` bo'yicha tartiblab** qulflanadi — ikki kassir teskari tartibda qulflab, bir-birini kutib qolmasligi (deadlock) uchun.
- **O'rtacha tannarx** — faqat kirim o'tkazilganda qayta hisoblanadi:
  ```
  eski = Σ hamma filiallardagi qoldiq (agar ≤ 0 bo'lsa → yangi tannarx = kirim narxi)
  yangi tannarx = round((eski × eski tannarx + kirim miqdori × kirim narxi) / (eski + kirim miqdori))
  ```
  Sotuv, qaytarish, ko'chirish va hisobdan chiqarish tannarxni o'zgartirmaydi.
- **Kirim** (`StockReceipt`): `DRAFT` — tahrirlanadi; `POST /receipts/:id/post` — bitta tranzaksiyada har qator uchun `RECEIPT` harakati + tannarx → `POSTED`. O'tkazilgan kirim o'zgarmaydi; xato bo'lsa — hisobdan chiqarish yoki inventarizatsiya. `DRAFT` ni bekor qilish mumkin (`CANCELLED`).
- **Hisobdan chiqarish** (`WriteOff`): sabab majburiy; har qator — `WRITE_OFF` harakati (manfiy).
- **Inventarizatsiya:** `DRAFT` yaratilganda filialdagi (yoki toifadagi) hamma faol tovar qatori qo'shiladi. Omborchi `countedQty` ni kiritadi (qisman saqlash mumkin). **Yakunlash** (OWNER yoki MANAGER): sanalmagan qator bo'lsa — `422 INVENTORY_NOT_COUNTED`; har qator uchun `expectedQty` = **yakunlash paytidagi** qoldiq (sanash paytida sotuv bo'lgan bo'lsa ham), `difference = countedQty − expectedQty`, farq 0 bo'lmasa — `ADJUSTMENT` harakati.
- **Ko'chirish:** bir tranzaksiyada `TRANSFER_OUT` (manba filial, manfiy) va `TRANSFER_IN` (qabul filiali, musbat). Darhol o'tadi, "yo'lda" holati MVP'da yo'q.

### 7.5 Smena

- Sotuv, naqd qarz to'lovi, naqd qaytarish va kassadan naqd xarajat **faqat ochiq smenada** (`422 SHIFT_REQUIRED`).
- Smena kassir + filial uchun. Bitta kassirda bir vaqtda bitta ochiq smena (`409 SHIFT_ALREADY_OPEN`, bazada ham — 6.3). Bitta filialda bir nechta kassir — har biri o'z smenasida.
- **Yopish:** kassir sanagan naqdni kiritadi → tizim kutilgan naqdni hisoblaydi → farq yoziladi. Yopilgan smena o'zgarmaydi.

```
expectedCash = openingCash
             + Σ Sale.cashAmount                    (shu smena)
             − Σ SaleReturn.amount  (refundMethod = CASH, shu smena)
             + Σ CustomerPayment.amount (method = CASH, shu smena)
             − Σ Expense.amount     (method = CASH, shu smena, bekor qilinmagan)
             − Σ SupplierPayment.amount (method = CASH, shu smena)
```

- OWNER yoki MANAGER boshqa kassirning ochiq smenasini majburan yopa oladi (kassir ketib qolgan bo'lsa) — `closingCash` ni o'zi kiritadi, auditga yoziladi.

### 7.6 Sotuv va to'lov

- Sotuv (`POST /api/sales`) **bitta tranzaksiyada:** ochiq smena → tovarlar faol (`CatalogService.getForSale`) → miqdorlar to'g'ri → narx katalogdan (frontend yuborgan narx ishlatilmaydi) → qatorlar `amount` → `subtotal` → chegirma tekshiruvi → `total` → to'lovlar tekshiruvi → qarz tekshiruvi → `nextNumber` → `Sale` + `SaleItem`'lar (nom, narx, tannarx nusxasi) → har qator uchun `StockService.apply(SALE, −qty)` → audit.
- **To'lovlar:** `cashAmount + cardAmount + transferAmount + debtAmount = total`, aks holda `422 PAYMENT_MISMATCH`. Aralash to'lov mumkin (qismi naqd, qismi karta). `cashReceived ≥ cashAmount` (qaytim = farqi, faqat chekda).
- **Qarzga:** `debtAmount > 0` bo'lsa `customerId` majburiy (`422 DEBT_REQUIRES_CUSTOMER`); `debtLimit` bo'lsa, `hozirgi qarz + debtAmount ≤ debtLimit` (`422 DEBT_LIMIT_EXCEEDED`).
- **Chegirma** — butun chekka, summa bilan: CASHIER `≤ percentOf(subtotal, store.cashierMaxDiscountPercent)` (pastga yaxlitlanadi), MANAGER va OWNER `≤ subtotal`. Chegirma bo'lsa `discountReason` majburiy. Buzilsa — `422 DISCOUNT_NOT_ALLOWED`.
- **Ikki marta bosish himoyasi:** frontend har to'lov oynasi uchun UUID yaratib, `Idempotency-Key` sarlavhasida yuboradi → `clientRequestId`. Xuddi shu kalit qayta kelsa, yangi sotuv yaratilmaydi, avvalgisi `200` bilan qaytadi. Internet uzilib, kassir qayta bossa ham dublikat bo'lmaydi.
- Sotuv o'zgartirilmaydi va o'chirilmaydi. Xato — faqat qaytarish orqali.

### 7.7 Qaytarish

- Qaytariladigan miqdor: har qatorda `quantity ≤ sotilgan − avval qaytarilgan` (`422 RETURN_EXCEEDS_SOLD`).
- **Qaytariladigan summa** chegirma ulushi bilan: `round(qator.amount × qaytgan miqdor / sotilgan miqdor × (sale.total − sale.deliveryFee) / sale.subtotal)`, pastga yaxlitlanadi. Jami qaytarilgan hech qachon `total − deliveryFee` dan oshmaydi.
- **Kim:** CASHIER — faqat o'zining **joriy ochiq smenasidagi** sotuvlarni; MANAGER va OWNER — sotuvdan keyin `RETURN_DAYS` (30) kun ichida (`422 RETURN_PERIOD_EXPIRED`).
- **Pulni qaytarish usuli:** `CASH` (ochiq smena kerak), `CARD`, `TRANSFER` yoki `DEBT` (sotuvda mijoz bo'lsa va uning hozirgi qarzi ≥ summa — qarzdan ayiriladi). Sabab majburiy.
- Bitta tranzaksiyada: `SaleReturn` + qatorlar (`costAmount = round(sotuv tannarxi × miqdor)`) → `SaleItem.returnedQty` oshadi → har qator uchun `StockService.apply(RETURN, +qty, unitCost = sotuvdagi tannarx)` → audit (`REFUND`).

### 7.8 Mijoz va qarz

```
mijoz.qarz = Σ Sale.debtAmount
           − Σ SaleReturn.amount (refundMethod = DEBT)
           − Σ CustomerPayment.amount
```

- Qarz bitta SQL so'rov bilan hisoblanadi (ro'yxatda ham — N+1 emas). Mijozlar ro'yxatida `debt` ustuni bor.
- Qarz to'lovi: `0 < amount ≤ qarz` (`422 PAYMENT_EXCEEDS_DEBT`). Naqd bo'lsa ochiq smena va `shiftId` majburiy. `Idempotency-Key` majburiy.
- **Qarz daftar** (`GET /customers/:id/ledger`): hamma qarzga sotuv (+), qaytarish (−) va to'lov (−) vaqt bo'yicha, har qatorda qoldiq bilan.
- Telefon `+998XXXXXXXXX` ko'rinishiga keltiriladi (`common/phone.ts`). Do'kon ichida bir telefon — bitta mijoz (`409 CONFLICT`).

### 7.9 Yetkazib beruvchi

```
biz.qarzimiz = Σ StockReceipt.total (POSTED, shu yetkazib beruvchi)
             − Σ SupplierPayment.amount
```

- To'lov `0 < amount ≤ qarzimiz` (`422 PAYMENT_EXCEEDS_DEBT`). Oldindan to'lash (avans) MVP'da yo'q — 13-bo'lim.
- Naqd to'lov kassadan berilsa (`fromShift: true`) — ochiq smena kerak, smena kassasidan ayiriladi.

### 7.10 Xarajat

- Toifa, summa, usul, sana (`spentAt`, standart — bugun) majburiy. `fromShift: true` va `CASH` bo'lsa — joriy smenaga bog'lanadi.
- CASHIER faqat o'z ochiq smenasidan naqd xarajat qo'sha oladi (masalan, "Transport"). Ro'yxatni OWNER va MANAGER ko'radi.
- O'chirilmaydi: OWNER bekor qiladi (`cancelledAt`, `cancelReason`). Bekor qilingan xarajat hisobotlarga va smena kassasiga kirmaydi.

### 7.11 Onlayn buyurtma

```mermaid
stateDiagram-v2
    [*] --> NEW: xaridor vitrinadan yubordi
    NEW --> CONFIRMED: xodim tasdiqladi (qoldiq band qilinadi)
    NEW --> CANCELLED: bekor (sabab bilan)
    CONFIRMED --> READY: yig'ildi
    CONFIRMED --> CANCELLED: bekor (band bo'shaydi)
    READY --> COMPLETED: topshirildi va to'landi (sotuv yaratiladi)
    CONFIRMED --> COMPLETED: topshirildi va to'landi
    READY --> CANCELLED: bekor (band bo'shaydi)
    COMPLETED --> [*]
    CANCELLED --> [*]
```

- **Yaratish** (ochiq API, tokensiz): do'kon `ACTIVE`, tarif onlayn savdoga ruxsat beradi va `onlineOrdersEnabled` (`422 ORDERS_DISABLED`) → tovarlar faol va `showOnline` → miqdor qoidasi → bo'sh qoldiq yetadi (`422 INSUFFICIENT_STOCK`) → narxlar katalogdan nusxa → `subtotal ≥ minOrderAmount` (`422 MIN_ORDER_AMOUNT`) → `DELIVERY` bo'lsa `deliveryEnabled` va manzil majburiy → `total = subtotal + deliveryFee` (faqat `DELIVERY`) → mijoz telefon bo'yicha topiladi yoki yaratiladi → `publicToken` (UUID) → xodimlarga Telegram xabari.
- Bitta buyurtmada ≤ 30 qator. Bir IP'dan 10 daqiqada ≤ 5 buyurtma (`429`).
- **Tasdiqlash** (`CONFIRMED`): `StockService.reserve()` — bo'sh qoldiq yetmasa `422 INSUFFICIENT_STOCK`, yetsa `Stock.reserved` oshadi. Band qilingan tovarni kassada sotib bo'lmaydi.
- **Bekor qilish**: sabab majburiy; `CONFIRMED` yoki `READY` dan bo'lsa — `release()`.
- **Topshirish** (`POST /orders/:id/complete`): xodimning shu filialda ochiq smenasi bo'lishi kerak. Bitta tranzaksiyada: `release()` → `SalesService.createFromOrder()` (sotuv `source = ONLINE`, narxlar buyurtmadagidek, `deliveryFee` bilan, odatdagi qoldiq kamayishi) → `Order.status = COMPLETED`, `saleId`. To'lov qarzga bo'lishi mumkin emas (`debt = 0`).
- Boshqa har qanday o'tish — `422 INVALID_STATUS_TRANSITION`. Har holat o'zgarishi auditga yoziladi va xaridorga Telegram xabari ketadi (`telegramChatId` bo'lsa).
- Vitrina tovar sonini ko'rsatmaydi — faqat "bor" yoki "tugagan" (raqobatchi qoldiqni bilmasligi uchun). Tannarx ochiq API'da hech qachon chiqmaydi.

### 7.12 Telegram

- **Bitta platforma boti**, `grammy`, long polling. `TELEGRAM_BOT_TOKEN` bo'sh bo'lsa, modul ishga tushmaydi. Staging va production'da **har xil bot** (bitta bot ikki serverda polling qilsa, Telegram xato beradi).
- **Xaridor:** `t.me/<bot>?start=s_<slug>` → bot do'kon nomini va "Do'konni ochish" tugmasini (Mini App, `APP_URL/s/<slug>`) yuboradi. Mini App ichidan berilgan buyurtmada `Telegram.WebApp.initData` ham yuboriladi; backend uni bot tokeni bilan HMAC orqali tekshiradi (Telegram hujjatidagi algoritm, `auth_date` ≤ 24 soat) va `telegramChatId` ni yozadi. Tekshiruvdan o'tmasa — buyurtma baribir qabul qilinadi, lekin `telegramChatId`siz.
- **Xodimni ulash:** profilda "Telegram'ni ulash" → backend 10 daqiqalik bir martalik kod beradi → `t.me/<bot>?start=link_<kod>` → bot `User.telegramChatId` ni yozadi. Bazada kodning faqat hash'i saqlanadi.
- **Xabarlar:** yangi buyurtma → do'kon OWNER va MANAGER'lariga (ulangan bo'lsa); buyurtma holati → xaridorga; har kuni 21:00 (Toshkent) → OWNER'ga kunlik hisobot (savdo, cheklar soni, o'rtacha chek, qarzga berilgan, kam qolgan tovarlar soni).
- Yuborish xatosi (bot bloklangan va hokazo) logga yoziladi, ilova yiqilmaydi.

### 7.13 Vaqt

- Server jarayoni UTC'da ishlaydi. Vaqt zonasi — `APP_TIMEZONE=Asia/Tashkent` (UTC+5, yozgi vaqt yo'q).
- "Kun" har doim Toshkent kuni: `2027-01-10` → `2027-01-09T19:00:00Z` dan `2027-01-10T19:00:00Z` gacha. Bu hisob faqat `common/time.ts` dagi funksiyalarda, testlari bilan.

## 8. Asosiy oqimlar

### 8.1 Do'kon ochish va birinchi sotuv

```mermaid
sequenceDiagram
    actor E as Do'kon egasi
    participant F as Frontend
    participant A as Backend
    E->>F: /register: do'kon nomi, ism, telefon, parol
    F->>A: POST /api/auth/register
    Note over A: Store + Asosiy filial + OWNER + toifalar, 14 kun STANDARD
    A-->>F: accessToken + rt cookie
    E->>F: Toifa va tovarlar (yoki Excel import)
    F->>A: POST /api/products
    E->>F: Kirim: yetkazib beruvchi, miqdor, narx
    F->>A: POST /api/receipts, POST /api/receipts/:id/post
    Note over A: qoldiq oshdi, tannarx hisoblandi
    E->>F: Kassir qo'shadi
    F->>A: POST /api/users (CASHIER, filial)
```

### 8.2 Kassada sotuv

```mermaid
sequenceDiagram
    actor K as Kassir
    participant P as Kassa ekrani
    participant S as sales
    participant ST as stock
    participant DB as PostgreSQL
    K->>P: Smenani ochadi (boshlang'ich naqd)
    K->>P: Skaner: shtrix-kod + Enter
    P->>P: Tovar savatchaga (+1)
    K->>P: To'lov: naqd 50 000, karta 23 500
    P->>S: POST /api/sales (Idempotency-Key)
    S->>DB: tranzaksiya: smena, narxlar, to'lovlar, raqam
    S->>ST: apply(SALE, −qty) har qator uchun
    ST->>DB: Stock FOR UPDATE, StockMovement
    ST-->>S: OK yoki 422 INSUFFICIENT_STOCK
    S-->>P: 201 Sale
    P->>S: GET /api/sales/:id/receipt
    P-->>K: Chek chop etildi, yangi sotuv
```

### 8.3 Onlayn buyurtma

```mermaid
sequenceDiagram
    actor X as Xaridor
    participant V as Vitrina (/s/:slug)
    participant O as orders
    participant T as telegram
    actor M as Xodim
    X->>V: Katalog, savatcha
    V->>O: POST /api/public/stores/:slug/orders
    O-->>V: 201 { number, publicToken }
    O->>T: notifyNewOrder
    T-->>M: "Yangi buyurtma №15"
    M->>O: POST /api/orders/:id/status (CONFIRMED)
    Note over O: qoldiq band qilindi
    T-->>X: "Buyurtmangiz tasdiqlandi"
    M->>O: POST /api/orders/:id/status (READY)
    M->>O: POST /api/orders/:id/complete (to'lov)
    Note over O: band bo'shadi, sotuv yaratildi, qoldiq kamaydi
    T-->>X: "Buyurtmangiz topshirildi"
```

## 9. Rollar va ruxsatlar

> Qoralama. Yakuniy jadvalni Ilyos T-03 da tasdiqlaydi; o'zgarsa, shu jadval va `api.md` birga yangilanadi.

| Amal | OWNER | MANAGER | CASHIER | STOREKEEPER |
| --- | :---: | :---: | :---: | :---: |
| Do'kon sozlamalari, onlayn savdo, tarif | ✅ | ko'radi | — | — |
| Filiallar | ✅ | ko'radi | — | — |
| Xodimlar | ✅ | faqat CASHIER va STOREKEEPER | — | — |
| Tovar va toifani qo'shish, tahrir | ✅ | ✅ | — | ✅ |
| Tovarlar, narx va qoldiqni ko'rish | ✅ | ✅ | ✅ | ✅ |
| Tannarxni ko'rish | ✅ | ✅ | — | ✅ |
| Excel import | ✅ | ✅ | — | — |
| Kirim, hisobdan chiqarish, ko'chirish | ✅ | ✅ | — | ✅ |
| Inventarizatsiya: sanash | ✅ | ✅ | — | ✅ |
| Inventarizatsiya: yakunlash | ✅ | ✅ | — | — |
| Smena va sotuv | ✅ | ✅ | ✅ | — |
| Chegirma | ✅ | ✅ | ≤ sozlamadagi % | — |
| Qaytarish | ✅ (30 kun) | ✅ (30 kun) | faqat joriy smenasidagi | — |
| Mijoz qo'shish, qarz to'lovini qabul qilish | ✅ | ✅ | ✅ | — |
| Mijozning qarz limitini o'zgartirish | ✅ | ✅ | — | — |
| Yetkazib beruvchilarni ko'rish va qo'shish | ✅ | ✅ | — | ✅ |
| Yetkazib beruvchiga to'lov | ✅ | ✅ | — | — |
| Xarajat qo'shish | ✅ | ✅ | smenasidan naqd | — |
| Xarajatni bekor qilish | ✅ | — | — | — |
| Hisobotlar (savdo, top tovarlar, kam qolgan) | ✅ | ✅ | — | — |
| Foyda va tovar qoldig'i qiymati | ✅ | — | — | — |
| Dashboard | ✅ | ✅ | — | — |
| Onlayn buyurtmalar | ✅ | ✅ | ✅ | — |
| Telegram'ni ulash (xabar olish) | ✅ | ✅ | — | — |

**Filial:** CASHIER va STOREKEEPER faqat o'z filiali (`User.branchId`) bilan ishlaydi — boshqa filial `branchId`si bilan so'rov `403 BRANCH_FORBIDDEN`. OWNER va MANAGER (`branchId = null`) hamma filiallar bilan.

**SUPER_ADMIN** faqat `/api/admin/*` ga kiradi: do'konlar ro'yxati, tarif, bloklash va umumiy statistika. Do'konlarning savdo, mijoz va tovar ma'lumotlarini **ko'rmaydi** — faqat sonlar (nechta tovar, oxirgi sotuv vaqti).

**Qanday ishlaydi:**

1. `JwtAuthGuard` (global): tokenni tekshiradi va xodimni **har so'rovda bazadan o'qiydi** (`isActive`, `role`, `storeId`, `branchId`, do'kon `status`). Bloklash va rol o'zgarishi darhol kuchga kiradi. Keyin `storeId` ni so'rov kontekstiga (CLS) yozadi — `TenantPrismaService` shundan oladi. `@Public()` endpoint'lar bundan mustasno.
2. `RolesGuard` + `@Roles(...)`: rol ro'yxatda bo'lmasa — `403 FORBIDDEN`.
3. Filial — `BranchAccessService.assertBranch(user, branchId)` service ichida.
4. Qatordagi ruxsat (masalan, "kassirning o'z smenasi") — service ichida.
5. `mustChangePassword = true` bo'lsa, faqat `/auth/me`, `/auth/change-password`, `/auth/logout` ishlaydi; qolgani `403 PASSWORD_CHANGE_REQUIRED`.

## 10. Xavfsizlik

### 10.1 Do'konlarni ajratish (tenant isolation)

Bu bo'limdagi xato — eng qimmat xato: bir do'kon egasi boshqasining savdosini yoki mijozlarini ko'rib qolsa, platforma yopiladi.

- **`TenantPrismaService`** — Prisma client extension (`$extends({ query: { $allModels: ... } })`). `storeId` maydoni bor har model uchun: o'qish, yangilash, o'chirish va `count`/`aggregate`/`groupBy` so'rovlariga `where.storeId = <kontekstdagi storeId>` qo'shadi; `create`/`createMany` da `data.storeId` ni qo'yadi (boshqa qiymat yuborilgan bo'lsa — xato).
- Kontekstda `storeId` bo'lmasa va tenant jadvaliga so'rov kelsa — **xato tashlanadi** (jim o'tkazib yuborilmaydi).
- **Nested create** (`sale.create({ data: { items: { create: [...] } } })`) extension'dan o'tmaydi. Shuning uchun bola qatorlar alohida `createMany` bilan, o'sha tranzaksiyada yoziladi.
- **Xom SQL** (`$queryRaw`) ham extension'dan o'tmaydi: har xom so'rovda `"storeId" = ${storeId}` **qo'lda** yoziladi. Review'da birinchi tekshiriladigan narsa shu.
- Boshqa do'konning `id`si bilan so'rov — `404 NOT_FOUND` (`403` emas: yozuv borligini ham bildirmaymiz).
- Kontekstsiz joylar (cron, bot, ochiq vitrina) — `tenantPrisma.runAs(storeId, fn)` orqali, `storeId` aniq beriladi.
- **Majburiy e2e test** (`test/tenant.e2e-spec.ts`, T-13): ikki do'kon yaratiladi; A do'kon xodimi B do'konning har bir resursini `id` bilan o'qish, o'zgartirish va ro'yxatda ko'rishga urinadi — hammasi `404` yoki bo'sh ro'yxat. Har modul egasi o'z endpoint'larini shu jadvalga qo'shadi. Bu test qizil bo'lsa, hech qanday PR merge qilinmaydi.

### 10.2 Kirish va sessiya

- Parol: bcrypt (cost 12), kamida 8 belgi, telefon raqami bilan bir xil bo'lmaydi.
- Login xatosi doim bir xil: "Telefon yoki parol noto'g'ri".
- **Limit faqat kerakli joyda** (`@Throttle`, global guard EMAS): login — bir IP'dan daqiqasiga 5; ro'yxatdan o'tish — soatiga 3; ochiq buyurtma — 10 daqiqada 5 → `429 TOO_MANY_REQUESTS`. Do'kon bitta Wi-Fi (bitta IP) ortida ishlaydi — global limit butun kassani to'xtatib qo'yadi. Nginx ortida real IP uchun `trust proxy`.
- Access token 15 daqiqa, faqat xotirada. Refresh token: 32 bayt tasodifiy, bazada SHA-256 hash, cookie `rt`: `HttpOnly; Secure; SameSite=Strict; Path=/api/auth`. Har safar almashadi; bekor qilingan token qayta kelsa — hamma sessiyalar yopiladi.
- Xodim bloklansa, paroli tiklansa yoki do'kon bloklansa — hamma refresh tokenlari bekor qilinadi.

### 10.3 API

- `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- SQL faqat Prisma orqali. Xom so'rov — faqat `$queryRaw` (template), hech qachon `$queryRawUnsafe` + foydalanuvchi matni.
- Narx, tannarx, chegirma chegarasi, rol va `storeId` **hech qachon frontend'dan olinmaydi** — doim bazadan.
- 500 xatoda stack trace qaytmaydi. `helmet()` yoqiladi. Production'da Swagger va CORS o'chiq.
- Ochiq endpoint'lar faqat: `/api/auth/login|register|refresh`, `/api/plans`, `/api/public/*`, `/api/health`. Ochiq javoblarda tannarx, aniq qoldiq, xodim va mijoz ma'lumoti yo'q.

### 10.4 Ma'lumot

- Mijozlarning ismi va telefoni — shaxsiy ma'lumot. Lokal va staging'da faqat soxta ma'lumot (seed). Production ma'lumoti noutbuklarga, chatlarga, skrinshotlarga ko'chirilmaydi.
- Logga parol, token va Telegram `initData` yozilmaydi.
- Narx o'zgarishi, qaytarish, chegirma, smenani majburan yopish, tarif va bloklash `AuditLog`ga yoziladi.
- **Qonun:** "Shaxsga doir ma'lumotlar to'g'risida"gi qonun O'zbekiston fuqarolarining shaxsiy ma'lumotlarini O'zbekiston hududidagi serverlarda saqlashni talab qiladi. Production serveri va backup — O'zbekistonda (13.2). Staging (soxta ma'lumot) istalgan joyda.

### 10.5 Frontend

- `dangerouslySetInnerHTML` ishlatilmaydi. Token `localStorage`da saqlanmaydi.
- Kassa savatchasi `localStorage`da saqlanishi mumkin (sahifa yangilansa yo'qolmasligi uchun), lekin token va shaxsiy ma'lumot emas.

### 10.6 Ochiq (public) repo qoidalari

Repo public: kod, commit tarixi, issue, PR va Actions loglarini **hamma** ko'radi.

- Repoga hech qachon tushmaydi: `.env`, parol, token, kalit, server kirish ma'lumotlari, haqiqiy do'kon yoki mijoz ma'lumoti, haqiqiy ma'lumot ko'ringan skrinshot. **Test skriptlarida ham** parol yozilmaydi — faqat env'dan (F-2 da shunday sizish bo'lgan).
- Sir tasodifan push qilinsa — darhol Ilyosga ayting va **sirni almashtiring**. Commit'ni o'chirish yetarli emas.
- Secret scanning va push protection yoqilgan: sir bor push'ni GitHub o'zi to'xtatadi.
- Actions: sirlar faqat GitHub Secrets'da. `pull_request_target` ishlatilmaydi. Avto-merge tokenlari va workflow'lari taqiqlangan.
- Har kim git'da GitHub'ning **noreply** email'ini ishlatadi.

## 11. Muhitlar, deploy va backup

| Muhit | Qayerda | Ma'lumot | Deploy | Manzil |
| --- | --- | --- | --- | --- |
| local | Dasturchi kompyuteri | Seed (soxta) | `npm run dev` | `localhost:5173` |
| staging | VPS | Seed (soxta), **alohida baza** | `main`ga merge → avtomatik | `market.84-46-252-77.sslip.io` |
| production | O'zbekistondagi VPS | Haqiqiy, **alohida baza** | Qo'lda, Ilyos ruxsati bilan | domen T-42 da |

- Staging va production bazalari, sirlari va Telegram botlari **birinchi kundan alohida**. Seed va test skriptlari `NODE_ENV=production` da ishga tushmaydi (skriptning o'zi tekshiradi va to'xtaydi).
- **Docker Compose servislari:** `db` (PostgreSQL 17), `backend` (Node 24, ishga tushishda `prisma migrate deploy`), `web` (Nginx: landing, SPA va `/api` proksi). Volume'lar: `pgdata`, `uploads`.

**CI/CD (GitHub Actions):**

- Har PR'da: backend va frontend uchun `npm ci` → lint → typecheck → test (tenant e2e bilan) → build. Qizil bo'lsa merge qilinmaydi (`main` ruleset'ida status checks).
- `main`ga merge: Actions staging serverga deploy qiladi va `/api/health` ni tekshiradi.
- Production — qo'lda ishga tushiriladigan workflow, faqat Ilyos tasdiqlagandan keyin (T-79).

**Backup (production):** har kuni 03:00 (Toshkent) `pg_dump -Fc` + `uploads` → shifrlanadi → server tashqarisidagi saqlashga (u ham O'zbekistonda). 14 kunlik + 4 haftalik nusxa. Xato bo'lsa — Telegram'ga xabar. Production'ga chiqishdan oldin backup'dan **tiklab ko'riladi** (T-79).

**Env o'zgaruvchilari (backend):**

| Nomi | Misol | Izoh |
| --- | --- | --- |
| `NODE_ENV` | `development` | `staging` / `production` |
| `PORT` | `3000` | |
| `DATABASE_URL` | `postgresql://market:market@localhost:5432/market` | |
| `JWT_ACCESS_SECRET` | — | `openssl rand -base64 48`, har muhitda boshqa |
| `JWT_ACCESS_TTL` | `15m` | |
| `REFRESH_TTL_DAYS` | `14` | |
| `COOKIE_SECURE` | `false` | staging va production'da `true` |
| `APP_URL` | `http://localhost:5173` | Vitrina va bot havolalari uchun |
| `APP_TIMEZONE` | `Asia/Tashkent` | |
| `UPLOAD_DIR` | `./uploads` | Serverda `/data/uploads` (volume) |
| `MAX_IMAGE_MB` | `3` | |
| `TRIAL_DAYS` | `14` | Yangi do'kon sinov muddati |
| `RETURN_DAYS` | `30` | |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` | — | Bo'sh bo'lsa, bot o'chiq. Staging va production'da **har xil bot** |
| `SEED_PASSWORD` | — | Faqat seed uchun, repoda yo'q |
| `SUPER_ADMIN_PHONE`, `SUPER_ADMIN_PASSWORD` | — | Faqat `npm run create-super-admin` uchun |

Frontend: `VITE_API_URL=/api`, `VITE_APP_ENV=local|staging|production` (staging'da ekranda "STAGING" belgisi), `VITE_TELEGRAM_BOT_USERNAME`.

## 12. Kod qoidalari

**Nomlash**

- Kod (o'zgaruvchi, funksiya, jadval) — inglizcha. Foydalanuvchi ko'radigan matn — o'zbekcha (lotin), kirill yo'q.
- Backend fayllari `kebab-case` (`products.service.ts`), React komponentlari `PascalCase` (`ProductForm.tsx`).
- Prisma modellari `PascalCase`, birlikda (`Product`); maydonlar `camelCase`; enum qiymatlari `UPPER_SNAKE`.
- API yo'llari `kebab-case`, ko'plikda (`/api/write-offs`); JSON maydonlari `camelCase`.

**TypeScript**

- `strict: true`. `any` ESLint bilan taqiqlangan; noma'lum tip — `unknown`.
- TypeScript versiyasini skelet qo'ygan holatda qoldiring. `typescript@latest` ga o'zingiz ko'tarmang.

**Versiyalar (skeletdagidek)**

Node.js 24 LTS · NestJS 12 · Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg@7`) · PostgreSQL 17 · React 19 · Vite 8 · Ant Design 6 · TanStack Query 5 · Recharts 3 · exceljs 4 · grammy 1 · nestjs-cls.

> npm'da `prisma@latest` Prisma 8 ning rc versiyasiga ko'rsatishi mumkin — doim `@7` bilan o'rnating.

**Prisma migratsiyalari (jamoaviy qoida)**

1. Sxemani o'zgartirishdan oldin `main`dan yangilaning.
2. Bitta PR — eng ko'pi bilan bitta migratsiya: `npx prisma migrate dev --name <nima-o'zgardi>`.
3. `main`ga tushgan migratsiya hech qachon tahrirlanmaydi — yangi migratsiya qo'shiladi.
4. Ikki PR'da migratsiya to'qnashsa: keyingi PR o'z migratsiya papkasini o'chiradi, `main`dan yangilanadi va `migrate dev`ni qaytadan ishlatadi.
5. `backend/prisma/` dagi har o'zgarishni Husanjon (T-05 egasi) ko'rib chiqadi; uning o'z PR'ini — Ilyos.
6. Yangi jadval qo'shilsa — `storeId` bilan va `TENANT_MODELS` ro'yxatiga qo'shiladi.
7. Staging va production'da faqat `prisma migrate deploy`.

**Git**

- `main`ga faqat PR orqali. Branch: `feature/T-14-tovarlar-api`, `fix/T-71-...`. Commit: `T-14: tovarlarni shtrix-kod bo'yicha qidirish`.
- PR ≤ 400 qator. **Stacked PR yo'q** — har PR `main`dan ochiladi. O'z PR'ingizni o'zingiz approve yoki merge qilmaysiz.
- Kim yozganini bilish uchun `git blame` / `git log -S` ishlatiladi (kim merge qilgani emas).

**Majburiy testlar (backend)**

Quyidagilarning unit testi bo'lmasa, PR qabul qilinmaydi: miqdor qoidasi va `lineAmount` yaxlitlashi, o'rtacha tannarx, `StockService.apply` (manfiy qoldiq, `balanceAfter`), sotuv to'lovlari va chegirma chegarasi, qarz hisobi (qarzga sotuv, to'lov, `DEBT` qaytarish), qaytarish summasi (chegirma ulushi bilan) va miqdor chegarasi, smena kutilgan naqdi, buyurtma holat o'tishlari va band qilish, tarif limitlari, Toshkent kun chegaralari, Telegram `initData` tekshiruvi.

E2E: login/refresh/logout; ro'yxatdan o'tish; **ikki do'kon ajratilishi (10.1)**; rollar matritsasi; oxirgi 1 dona tovarga ikki parallel sotuv (`allowNegativeStock = false`) → bittasi `201`, bittasi `422`; bitta `Idempotency-Key` bilan ikki so'rov → bitta sotuv.

## 13. Ochiq savollar va qarorlar

### 13.1 Do'kon egalaridan so'raladi (T-02, Ilyos, 22.12)

Javob kelguncha jadvaldagi taxmin bilan ishlaymiz.

| # | Savol | Nimaga ta'sir qiladi | Hozirgi taxmin |
| --- | --- | --- | --- |
| 1 | Qanday do'kon (oziq-ovqat, kiyim, xo'jalik)? Tarozida tortiladigan tovarlar bormi? | `Unit`, kassa ekrani | Aralash; kg tovarlar bor, miqdor qo'lda kiritiladi. Tarozi shtrix-kodi MVP'da yo'q |
| 2 | Fiskal chek (onlayn-NKM, virtual kassa) hozir nimada chiqadi? | T-34 | Bizning chek — ichki chek, fiskal emas |
| 3 | To'lov usullari: naqd, Uzcard/Humo terminal, Click/Payme? | `PaymentMethod` | Naqd, karta, o'tkazma |
| 4 | Qarzga savdo qilasizmi? Mijozga limit kerakmi? | T-28, T-33 | Ha; limit ixtiyoriy |
| 5 | Kassir qancha chegirma bera oladi? | 7.6 | 5% (sozlanadi) |
| 6 | Qaytarish muddati? Kassir o'zi qaytara oladimi? | 7.7 | 30 kun; kassir faqat joriy smenadagi |
| 7 | Nechta filial? Filiallar orasida tovar ko'chiriladimi? | T-45 | 1–3 filial; ko'chirish past ustuvorlik |
| 8 | Nechta tovar va hozir qayerda (Excel, 1C, daftar)? | T-44 | 300–3000, Excel |
| 9 | Chek printeri (58/80 mm) va shtrix-kod skaneri bormi? | T-38 | 80 mm termal, USB skaner (klaviatura rejimida) |
| 10 | Yetkazib berasizmi? Narxi qancha? | 7.11 | Ixtiyoriy, bitta qat'iy narx |
| 11 | Yetkazib beruvchiga oldindan to'laysizmi (avans)? | 7.9 | MVP'da yo'q |
| 12 | Kassirlar smena bilan ishlaydimi? Kuniga nechta smena? | 7.5 | Har kassir o'z smenasi |
| 13 | Interfeys faqat o'zbekchami? Rus tili kerakmi? | Butun frontend | Faqat o'zbek. Rus tili kerak bo'lsa — 30.12 gacha aytilishi shart |
| 14 | Oyiga qancha to'lashga tayyorsiz? | 7.2 | 7.2 jadvali |

### 13.2 Ilyos qarori kerak

| # | Qaror | Nega shoshilinch | Tavsiya |
| --- | --- | --- | --- |
| 1 | Tarif narxlari va limitlar (T-03) | T-26 04.01 da boshlanadi | 7.2 jadvali |
| 2 | Production serveri O'zbekistonda (T-42) | Qonun talabi (10.4). T-79 dan oldin | 2 vCPU, 4 GB RAM, 60+ GB SSD, Toshkentdagi data-markaz |
| 3 | Domen va bot nomi (T-42) | Vitrina havolalari, landing, Telegram | Masalan, `market.zyron.uz`, `@market_dokon_bot` |
| 4 | Pilot do'kon (T-80) | Sinov 02.02 da | 1 ta kichik do'kon, 1 kassa |
| 5 | Ro'yxatdan o'tishda SMS tasdiqlash | Soxta ro'yxatdan o'tishlar bo'lishi mumkin | MVP'da yo'q; kerak bo'lsa, keyin Eskiz orqali |
