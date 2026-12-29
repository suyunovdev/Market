# Frontend — tuzilishi va qo'llanma

Bu hujjat `frontend/` papkasida qanday ishlashni va yangi sahifa qo'shishni tushuntiradi.
Asosiy manba: `docs/arxitektura.md` (5.1 — sahifalar va rollar jadvali).

## 1. Papkalar

```
frontend/src/
  api/         backend bilan aloqa: client.ts (axios), auth.ts, health.ts, schema.d.ts (OpenAPI tiplari)
  app/         ilova yadrosi: routes.ts, menu.ts, router.tsx, theme.ts, themeMode.ts, providers.tsx
  auth/        kirish holati va rol himoyasi: AuthProvider, RequireAuth, RequireRole, access.ts, redirect.ts
  branch/      joriy filial: BranchProvider, useBranch() (T-36 da tanlagich qo'shiladi)
  components/  umumiy kichik komponentlar (MoneyText, StatusTag, PageHeader, EmptyState, ...)
  layouts/     qobiqlar: MainLayout (menyu + header), AuthLayout (kirish), BlankLayout (vitrina)
  lib/         yordamchilar: format.ts (pul/sana), timezone.ts, tone.ts (rang ohanglari), useTableParams.ts
  pages/       sahifalar (auth/, dev/, qolganlari keyingi tasklarda qo'shiladi)
```

Yo'l aliaslari: `@/` = `frontend/src/` (`vite.config.ts` va `tsconfig.app.json` da).

## 2. Bitta manba: `app/routes.ts`

Barcha sahifalar `pageRoutes` massivida yozilgan. Har bir band:

| Maydon | Ma'nosi |
| --- | --- |
| `path` | URL yo'li (`/receipts/:id` kabi parametrlar ham mumkin) |
| `title` | Menyudagi nomi va header sarlavhasi |
| `roles` | `null` — kirmagan ham ko'radi; `[]` — hamma kirgan xodim; `['OWNER', 'MANAGER']` — faqat shular |
| `task` | Bu sahifa qaysi taskda quriladi (placeholderda ko'rsatiladi) |
| `page` | Tayyor sahifa fayli: `() => import('@/pages/...')`. Yo'q bo'lsa "tez orada" sahifasi ochiladi |

Menyu (`app/menu.ts`), 403 tekshiruvi (`RequireRole`) va header sarlavhasi — hammasi shu ro'yxatdan o'qiydi.
Shuning uchun ruxsatni faqat `routes.ts` da o'zgartirasiz, boshqa joyda takrorlamaysiz.

## 3. Qaysi rol qayerga tushadi

`auth/redirect.ts` dagi `HOME_BY_ROLE`:

| Rol | Kirgandan keyin |
| --- | --- |
| `SUPER_ADMIN` | `/admin` |
| `OWNER`, `MANAGER` | `/dashboard` |
| `CASHIER` | `/pos` |
| `STOREKEEPER` | `/stock` |

`/` ga kirilsa `RoleHome` shu jadval bo'yicha yo'naltiradi. `next` parametri faqat ichki yo'l bo'lsa qabul qilinadi (`safeNext`).

## 4. Himoya qanday ishlaydi

- `RequireAuth` — kirmagan foydalanuvchini `/login?next=...` ga yuboradi.
- `RequireRole` — URL ochgan sahifaning `roles` i foydalanuvchi roliga mos kelmasa, **403** (`ForbiddenPage`) ko'rsatadi. Yo'naltirish yo'q, shuning uchun cheksiz aylanish bo'lmaydi.
- `auth/access.ts` dagi `canAccess(role, routeRoles)` — yagona qoida, menyu ham shuni ishlatadi.
- Kirish/parol sahifalari (`/login`, `/register`, `/change-password`) menyusiz `AuthLayout` ichida; `/change-password` esa faqat kirganlarga ochiq.
- `roles: null` va AuthLayout ga kirmagan yo'llar `BlankLayout` da (masalan `/s/:slug` vitrina).

## 5. Yangi sahifa qo'shish

1. `frontend/src/pages/` ichida fayl yarating, masalan `pages/products/ProductListPage.tsx`:

   ```tsx
   export default function ProductListPage() {
     return <div>Tovarlar ro'yxati</div>;
   }
   ```

2. `frontend/src/app/routes.ts` da mavjud bandga `page` ni ulang (yoki yangi band qo'shing):

   ```ts
   {
     path: '/products',
     title: 'Tovarlar',
     roles: [],
     task: 'T-20',
     page: () => import('@/pages/products/ProductListPage'),
   },
   ```

3. Sahifa menyuda ko'rinishi kerak bo'lsa — `app/menu.ts` dagi `MENU` ro'yxatiga `[path, icon]` qo'shing.
   Ichki sahifalar (`/receipts/:id`, `/stock/movements`) menyuga chiqmaydi, faqat `routes.ts` da bo'ladi.
4. `app/routes.test.ts` va `app/menu.test.ts` dagi testlarga yangi yo'lni qo'shing.

Sahifa ichida: `PageHeader` (sarlavha + tugma), `EmptyState` / `ErrorState`, `MoneyText`, `StatusTag`, `DateText` kabi tayyor komponentlardan foydalaning — namuna `pages/dev/ComponentsShowcase.tsx` da.

## 6. Mavzu (ranglar)

- Rang kodlari faqat `app/theme.ts` (Ant Design tokenlari) va `lib/tone.ts` ichida yoziladi.
- Komponentlarda rang o'rniga `var(--ant-color-primary)`, `var(--ant-color-border-secondary)` kabi tokenlar yoki `useTone()` ishlatiladi.
- Yorug'/qorong'i rejim `ThemeModeProvider` orqali boshqariladi (`light | dark | system`), tanlov `localStorage` da `market-theme` kalitida saqlanadi.

## 7. Buyruqlar (`frontend/` papkasida)

```bash
npm run dev        # lokal server (Vite)
npm test           # vitest — routes, menu, auth, format testlari
npm run typecheck  # TypeScript tekshiruvi
npm run lint       # ESLint
npm run build      # tsc + vite build
```

Node 24 kerak (`.nvmrc` ga qarang). CI `.github/workflows/ci.yml` da shu tekshiruvlarni yurgizadi.
