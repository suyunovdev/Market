# TZ: Behruzbek — Backend-1 (yetakchi)

| | |
| --- | --- |
| **Rol** | Backend yetakchisi: baza sxemasi, kirish, do'konlarni ajratish, tariflar, super-admin, Telegram bot |
| **Modullar** | `backend/prisma/`, `auth/`, `audit/`, `plans/`, `admin/`, `telegram/`, `common/guards/`, `common/decorators/` (`@IdempotencyKey`dan tashqari), `src/prisma/` (TenantPrismaService) |
| **Review juftligi** | Husanjon (siz uning PR'larini, u sizning PR'laringizni ko'radi) |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 4, 6, 7.1, 7.2, 7.12, 9, 10-bo'limlar; [api.md](../api.md) — 2, 4.1, 4.2, 4.13, 4.14 |

Siz platformaning "poydevori"siz: baza sxemasi, kim kirishi mumkinligi va eng muhimi — **bir do'kon boshqa do'konning ma'lumotini hech qachon ko'rmasligi**. Bu joylardagi xato eng qimmat xato, shuning uchun har birida **test majburiy**.

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-04 | Arxitekturani jamoaga tushuntirish | — | 21.12 | Hamma |
| T-05 | Baza sxemasi, migratsiya va seed | — | 23.12 | Butun backend |
| T-11 | Kirish va sessiyalar (telefon bilan) | 24.12 | 26.12 | Dalerjon (T-18) |
| T-12 | Ro'yxatdan o'tish: yangi do'kon | 24.12 | 28.12 | Dalerjon (T-18) |
| T-13 | Do'konlarni ajratish, rollar va filial ruxsati | 24.12 | 30.12 | Butun backend |
| T-26 | Tariflar va limitlar | 04.01 | 08.01 | Dalerjon (T-36), o'zingiz (T-43) |
| T-43 | Super-admin API | 12.01 | 15.01 | Dalerjon (T-49) |
| T-57 | Telegram bot | 19.01 | 24.01 | Muhammad Majidov (T-63), Dalerjon (T-62), Husanjon (T-59) |
| T-70 | Xatolarni tuzatish: auth, tenant, tarif, bot | — | 31.01 | Pilot |

---

## T-04 · Arxitekturani jamoaga tushuntirish · 21.12

**Maqsad:** har bir a'zo tizim qanday ishlashini va o'z kodi qayerga tushishini tushunsin.

1. `arxitektura.md` va `api.md` ni to'liq o'qing. Tushunmagan yoki rozi bo'lmagan joylarni yozib qo'ying.
2. 21.12 dagi darsda 30–40 daqiqalik tushuntirish:
   - sxema (3-bo'lim) va so'rov yo'li: brauzer → Nginx → NestJS → Prisma → PostgreSQL;
   - **multi-tenant**: nega har jadvalda `storeId` va nega uni qo'lda yozmaymiz (10.1);
   - modullar va egalari (4-bo'lim), "qoldiqqa faqat `StockService` yozadi" qoidasi;
   - sotuv bitta tranzaksiyada qanday o'tadi (8.2-diagramma);
   - "avval kontrakt" qoidasi va migratsiya qoidalari (12-bo'lim).
3. Oxirida har kishidan so'rang: "Birinchi taskingiz kodi qaysi papkada bo'ladi va kimdan nimani kutasiz?"
4. Qarorlar va o'zgarish takliflarini `arxitektura.md` ga PR qiling (Ilyos tasdiqlaydi).

**Qayerdan boshlash:** AI yordamchingizdan `arxitektura.md` asosida 10 ta "jamoa beradigan savol va javob" tayyorlashni so'rang va o'zingiz javob berib ko'ring.

**Qabul mezoni**

- [ ] Arxitektura va multi-tenant qoidasi jamoaga tushuntirilgan
- [ ] Har a'zo o'z moduli yoki sahifasini va birinchi bog'liqligini ayta oladi
- [ ] Qarorlar va savollar `arxitektura.md` ga PR qilingan

## T-05 · Baza sxemasi, migratsiya va seed · 23.12

**Maqsad:** 31 jadvalli sxema, migratsiyalar va soxta ma'lumot. Butun jamoa shu bazada ishlaydi.

1. Skeletdagi `backend/prisma/schema.prisma` da faqat `User` va `RefreshToken` bor. 6.1-bo'limdagi enum'lar va 6.2-bo'limdagi hamma modelni yozing: bog'lanishlar, `@@index`, `@@unique`.
   - Har model (Store, RefreshToken, SubscriptionPayment'dan tashqari) — `storeId Int` + `store Store @relation(...)` + `@@index([storeId])`.
   - Do'kon ichida unique kalitlar — `@@unique([storeId, barcode])`, `@@unique([storeId, number])` va hokazo.
   - Miqdor — `Decimal @db.Decimal(12, 3)`. Pul — `Int`. `spentAt` — `@db.Date`. `StoreCounter` — `@@id([storeId, key])`.
2. Skeletda `init` migratsiyasi bor (`User`, `RefreshToken`). Sizniki — keyingisi: `npx prisma migrate dev --create-only --name schema`.
   - `User` ga majburiy `phone` qo'shiladi, skelet seed'idagi soxta xodimlar (`owner`, `cashier` ...) unga xalaqit beradi. Yaratilgan `migration.sql` boshiga `DELETE FROM "RefreshToken"; DELETE FROM "User";` yozing, keyin `npx prisma migrate dev`. Staging'da ham shu ishlaydi.
   - `username` o'chgani uchun skeletdagi `auth.service.ts`, DTO'lar va seed **shu PR'da** `phone` ga o'tkaziladi (T-11 ning 1-bandi), aks holda CI qizil bo'ladi.
3. Ikkinchi migratsiya — qo'lda SQL: `npx prisma migrate dev --create-only --name constraints` → 6.3-bo'limdagi SQL → `npx prisma migrate dev`.
4. `src/prisma/tenant-models.ts` — `storeId` bor modellar ro'yxati (`TENANT_MODELS`). T-13 shundan foydalanadi.
5. `prisma/seed.ts` — faqat soxta ma'lumot (`@faker-js/faker`):
   - **Ikki do'kon** (do'konlar ajratilishini sinash uchun): "Demo Market" (STANDARD, 2 filial) va "Kichik do'kon" (FREE, 1 filial);
   - har do'konda har rolda bittadan xodim (telefonlar `+99890000000X` ko'rinishida), CASHIER va STOREKEEPER — filialga bog'langan;
   - "Demo Market": 8 toifa, ~120 tovar (oziq-ovqat, ichimlik, xo'jalik; 15 tasi `KG`), shtrix-kodlar `200...` bilan; 3 yetkazib beruvchi; har filialga kirim (POSTED, qoldiq va tannarx bilan); 20 mijoz (5 tasida qarz); oxirgi 14 kunga ~300 sotuv (har xil to'lov), 5 qaytarish, 10 xarajat; 3 onlayn buyurtma (NEW, CONFIRMED, COMPLETED);
   - "Kichik do'kon": 20 tovar, 30 sotuv.
   - Sotuv va kirimlar seed'da ham **qoidaga mos**: `Stock` = `StockMovement` yig'indisi, `Sale` to'lovlari = `total`.
   - Parol `SEED_PASSWORD` env'dan, repoda yozilmaydi. `NODE_ENV=production` bo'lsa seed **o'zi to'xtaydi**.
   - SUPER_ADMIN seed'da yaratilmaydi — `npm run create-super-admin` skripti (`SUPER_ADMIN_PHONE`, `SUPER_ADMIN_PASSWORD` env'dan).
6. Cheklovni qo'lda sinang: `psql` da bitta kassirga ikkinchi `OPEN` smena INSERT qiling — xato berishi kerak.
7. `arxitektura.md` dagi ER diagrammani yakuniy sxema bilan solishtiring, farq bo'lsa yangilang.

**Qayerdan boshlash:** `arxitektura.md` 6.2 ni AI'ga bering va modellarni bittalab yozdiring; har 5 modeldan keyin `npx prisma@7 validate` qiling. Seed uchun ma'lumot yaratish funksiyalarini (`seedStore`, `seedSales`) alohida yozing.

**Qabul mezoni**

- [ ] Barcha jadvallar va bog'lanishlar sxemada, migratsiya ishlaydi
- [ ] `npx prisma migrate reset` noldan xatosiz o'tadi va seed ma'lumot qo'shadi
- [ ] 6.3-bo'limdagi cheklovlar bazada bor, ikkinchi ochiq smena rad etiladi
- [ ] Seed'da `Stock` va `StockMovement` mos, sotuvlar to'lovlari `total` ga teng
- [ ] Seed'da haqiqiy odam ma'lumoti va parol yo'q; production'da ishga tushmaydi

## T-11 · Kirish va sessiyalar (telefon bilan) · 26.12 (kontrakt 24.12)

**Maqsad:** skeletdagi login'ni Market'ga moslash. Endpoint'lar — `api.md` 4.1.

Skeletda login, refresh, logout, `me`, parolni almashtirish **ishlaydi** (username bilan). Siz:

1. **Login telefon bilan:** `{ phone, password }`. Telefon `common/phone.ts` bilan normallashtiriladi (`90 123 45 67` → `+998901234567`).
2. Tekshiruv tartibi: xodim topilmadi yoki parol xato → `401 INVALID_CREDENTIALS` ("Telefon yoki parol noto'g'ri" — qaysi biri xatoligini aytmaymiz); `isActive = false` → `403 USER_BLOCKED`; do'kon `BLOCKED` → `403 STORE_BLOCKED`.
3. Access token payload: `{ sub, storeId, role }`. `lastLoginAt` yangilanadi.
4. `Me` javobi `api.md` 3-bo'limdagidek: `store` ichida `effectivePlan` (T-26 gacha `plan` ning o'zi).
5. **Limit faqat login'da:** `@Throttle({ default: { limit: 5, ttl: 60000 } })` — global `ThrottlerGuard` YO'Q. F-2 da global limit butun API'ni daqiqasiga 5 so'rovga tushirib qo'ygan edi.
6. **Audit:** `LOGIN` va `LOGIN_FAILED` (telefon bilan, parolsiz).
7. `AuthService.revokeAllSessions(userId)` va `revokeStoreSessions(storeId)` (do'kon bloklanganda, T-43) — kontrakt PR'ida bering.

**Testlar:** unit — refresh almashishi; eski tokenni qayta ishlatganda hamma sessiyalar yopilishi. E2E — login → me → refresh → logout → refresh `401`; 6-urinish `429`; 20 ta ketma-ket `GET /api/health` → hammasi `200` (global limit yo'qligini isbotlaydi); bloklangan xodim `403 USER_BLOCKED`; bloklangan do'kon `403 STORE_BLOCKED`.

**Qayerdan boshlash:** skeletdagi `backend/src/auth/auth.service.ts` va uning testini o'qing — o'zgartirish asosan `username` → `phone` va payload'da.

**Qabul mezoni**

- [ ] Telefon bilan login ishlaydi, raqam har xil yozilsa ham topiladi
- [ ] Refresh token har safar almashadi, eskisi ikkinchi marta ishlamaydi
- [ ] Bloklangan xodim va bloklangan do'kon kira olmaydi
- [ ] Limit faqat login'da, boshqa endpoint'larda yo'q (test)
- [ ] Hech bir javobda `passwordHash` yoki token hash yo'q

## T-12 · Ro'yxatdan o'tish: yangi do'kon · 28.12 (kontrakt 24.12)

**Maqsad:** do'kon egasi saytga kirib, bir daqiqada do'kon ochadi. Qoidalar — `arxitektura.md` 7.1.

1. `POST /api/auth/register` `{ storeName, fullName, phone, password }`: nom 2–60 belgi; parol ≥ 8 va telefon bilan bir xil emas.
2. **Bitta tranzaksiyada:** slug yaratish → `Store` (`plan = STANDARD`, `planExpiresAt = hozir + TRIAL_DAYS`) → "Asosiy filial" → OWNER (`mustChangePassword = false`) → 5 ta xarajat toifasi (Ijara, Kommunal, Oylik, Transport, Boshqa).
3. **Slug:** lotinga o'girish (`o'` → `o`, `g'` → `g`, `sh` saqlanadi), kichik harf, bo'shliq → `-`, faqat `a-z0-9-`, 3–40 belgi. Band bo'lsa `-2`, `-3`... `admin`, `api`, `s`, `app`, `login` kabi so'zlar band ro'yxatida. Funksiya — `auth/slug.ts`, unit testi bilan.
4. Telefon band → `409 PHONE_TAKEN`.
5. Javob login'dagidek: `201 { accessToken, user: Me }` + `rt` cookie.
6. **Limit:** bir IP'dan soatiga 3 ta ro'yxatdan o'tish (`@Throttle`).
7. Audit: `CREATE Store`.

**Testlar:** unit — slug (`"Baraka Market"` → `baraka-market`, `"Do'kon №1"` → `dokon-1`, bo'sh yoki band so'z). E2E — ro'yxatdan o'tish → `me` da do'kon va filial; xuddi shu telefon bilan ikkinchi marta → `409`; 4-urinish → `429`; tranzaksiya: filial yaratishda xato bo'lsa do'kon ham yaratilmaydi.

**Qayerdan boshlash:** avval kontrakt PR'i (DTO + Swagger + soxta javob) — Dalerjon shu kuni sahifani boshlaydi. Keyin `slug.ts` va testlari, keyin tranzaksiya.

**Qabul mezoni**

- [ ] Yangi do'kon ochiladi: filial, ega, xarajat toifalari, 14 kunlik sinov
- [ ] Slug to'g'ri va unique, band so'zlar ishlatilmaydi
- [ ] Band telefon `409`, limit `429`
- [ ] Biror qadam xato bersa, hech narsa yaratilmaydi (test)

## T-13 · Do'konlarni ajratish, rollar va filial ruxsati · 30.12 (stub 24.12)

**Maqsad:** loyihadagi eng muhim xavfsizlik qoidasi — `arxitektura.md` 10.1 va 9-bo'lim.

1. **Stub (24.12):** `TenantPrismaService` — hozircha oddiy Prisma'ni qaytaradi; `@CurrentUser()` va `@Roles()` skeletda bor. Jamoa H2 da so'rovlarga `storeId` ni o'zi qo'shib ishlaydi — extension tayyor bo'lgach bu zarar qilmaydi.
2. **CLS:** `nestjs-cls` — `JwtAuthGuard` xodimni bazadan o'qigach `storeId`, `userId`, `role`, `branchId` ni kontekstga yozadi.
3. **`TenantPrismaService`:** `prisma.$extends({ query: { $allModels: { $allOperations } } })`:
   - model `TENANT_MODELS` da bo'lsa: `find*`, `count`, `aggregate`, `groupBy`, `update*`, `delete*`, `upsert` → `where.storeId = ctx`; `create`, `createMany` → `data.storeId = ctx` (boshqa qiymat — xato);
   - kontekstda `storeId` yo'q → `Error('Tenant konteksti yo'q')`;
   - `runAs(storeId, fn)` — cron, bot va ochiq API uchun.
   - Interaktiv tranzaksiya (`db.$transaction(async tx => ...)`) ichida ham filtr ishlashini testda isbotlang.
4. **`JwtAuthGuard`** har so'rovda xodimni o'qiydi: `isActive`, `role`, `storeId`, `branchId`, do'kon `status`. Do'kon `BLOCKED` → `403 STORE_BLOCKED`. SUPER_ADMIN faqat `/api/admin/*` va `/api/auth/*` ga kira oladi, boshqasi — `403`.
5. **`mustChangePassword`** — skeletdagidek: faqat `/auth/me`, `/auth/change-password`, `/auth/logout`.
6. **`BranchAccessService.assertBranch(user, branchId)`**: `user.branchId` bo'lsa va boshqa filial so'ralsa → `403 BRANCH_FORBIDDEN`; filial shu do'konniki bo'lmasa → `404`. `resolveBranch(user, branchId?)` — CASHIER va STOREKEEPER uchun `branchId` yuborilmasa o'z filialini qaytaradi.
7. **`AuditService.log()`** — skeletda faqat server logiga yozadi. T-05 dagi `AuditLog` jadvaliga yozadigan qiling, `storeId` kontekstdan. Imzo o'zgarmaydi: `log(entry, tx?)`.
8. **Tenant e2e testi** — `test/tenant.e2e-spec.ts`, jadval ko'rinishida: `[metod, yo'l, A do'kon xodimi B do'konning id'si bilan, kutilgan: 404 yoki bo'sh ro'yxat]`. H2 endpoint'lari (users, branches, store, categories, products) uchun to'ldiring. Keyingi modullar egalari o'z qatorlarini qo'shadi.
9. **Rollar e2e testi** — `test/roles.e2e-spec.ts`: `[metod, yo'l, rol, kutilgan status]`, 9-bo'lim jadvali bo'yicha, H2 endpoint'lari uchun.
10. Jamoaga qisqa yo'riqnoma (`docs/tenant.md`, 1 sahifa): yangi endpoint qo'shganda tenant va rollar jadvaliga qanday qator qo'shiladi.

**Testlar:** unit — extension: `findMany` ga filtr qo'shiladi, `create` ga `storeId` yoziladi, kontekstsiz so'rov xato beradi, boshqa `storeId` bilan `create` xato beradi. E2E — yuqoridagi ikki jadval.

**Qayerdan boshlash:** avval bitta model (`Category`) uchun extension'ni yozing va testini yashil qiling, keyin `TENANT_MODELS` ga kengaytiring. Prisma hujjatidagi "Client extensions → query component" bo'limini o'qing.

**Qabul mezoni**

- [ ] Kodda `storeId` yozilmasa ham so'rov faqat o'z do'koni ma'lumotini qaytaradi
- [ ] Boshqa do'konning id'si bilan so'rov `404` (e2e jadval, H2 endpoint'lari)
- [ ] Kassir boshqa filial bilan ishlay olmaydi (`403 BRANCH_FORBIDDEN`)
- [ ] Bloklangan xodim yoki do'konning keyingi so'rovi darhol rad etiladi
- [ ] Tokensiz `401`, rol yetmasa `403` — adashtirilmaydi
- [ ] Tenant va rollar testlari CI'da yashil

## T-26 · Tariflar va limitlar · 08.01 (kontrakt 04.01)

**Maqsad:** tarif bo'yicha cheklovlar. Qoidalar — `arxitektura.md` 7.2, endpoint'lar — `api.md` 4.2.

1. `plans/plans.ts` — 7.2-jadval (T-03 da Ilyos tasdiqlagan qiymatlar), bitta joyda.
2. `PlanLimitsService`:
   - `getEffectivePlan(store)` — muddat o'tgan bo'lsa `FREE`;
   - `getUsage(storeId)` — faol filiallar, faol xodimlar, faol tovarlar soni;
   - `assertCanAdd(storeId, 'branches' | 'users' | 'products', tx?)` → `422 PLAN_LIMIT_REACHED`;
   - `assertFeature(storeId, 'onlineOrders' | 'import')` → `422 PLAN_FEATURE_UNAVAILABLE`.
3. Limit chaqiruvlarini qo'shish: filial yaratish (Jahongir, `store/`), xodim yaratish va blokdan chiqarish (Jahongir, `users/`), tovar yaratish va faollashtirish (Husanjon, `catalog/`). O'zingiz kichik PR qilasiz, egalari review qiladi.
4. `GET /api/plans` (ochiq) va `GET /api/store/plan`.
5. `Me.store.effectivePlan` ni haqiqiy qiymatga ulang.

**Testlar:** unit — muddat o'tgan → `FREE`; limit chegarasida (199 → ruxsat, 200 → `422`); nofaol tovar limitga kirmaydi. E2E — FREE do'konda 3-xodim → `422`.

**Qayerdan boshlash:** `plans.ts` va `getEffectivePlan` dan boshlang — ular toza funksiyalar, testlash oson.

**Qabul mezoni**

- [ ] Limitga yetganda yangi qo'shish `422`, mavjud ma'lumot tegilmaydi
- [ ] Sinov muddati o'tgan do'kon FREE limitlarida ishlaydi
- [ ] FREE tarifda onlayn savdo va import yopiq
- [ ] `GET /store/plan` da foydalanish (`usage`) to'g'ri

## T-43 · Super-admin API · 15.01 (kontrakt 12.01)

**Maqsad:** platforma egasi do'konlarni boshqaradi. Endpoint'lar — `api.md` 4.14.

1. Hamma endpoint `@Roles('SUPER_ADMIN')`. Xom `PrismaService` ishlatiladi (do'konlararo so'rovlar), lekin **faqat** 4.14 dagi maydonlar qaytadi — savdo summasi, mijozlar va tovarlar ro'yxati yo'q.
2. Ro'yxatda `usage` va `salesLast30d` — bitta so'rov bilan (`groupBy`), har do'kon uchun alohida so'rov emas (N+1 yo'q).
3. **Tarif berish:** tranzaksiyada `SubscriptionPayment` + `plan` + `planExpiresAt = max(hozir, eski muddat) + months`. Audit `PLAN_CHANGE`.
4. **Bloklash:** sabab majburiy; `revokeStoreSessions(storeId)`; audit.
5. `GET /admin/stats`.

**Testlar:** E2E — OWNER `/admin/*` ga `403`; SUPER_ADMIN do'kon endpoint'lariga (`/products`) `403`; muddatli tarifni uzaytirish (qolgan kunlar yo'qolmaydi); bloklangan do'kon egasining keyingi so'rovi `403 STORE_BLOCKED`.

**Qayerdan boshlash:** `npm run create-super-admin` bilan lokal super-admin yarating; avval `GET /admin/stores` ni yozing.

**Qabul mezoni**

- [ ] Super-admin do'konlarni ko'radi, tarif beradi, bloklaydi
- [ ] Do'konlarning savdo va mijoz ma'lumoti super-admin'ga ochilmaydi
- [ ] Tarif uzaytirilganda qolgan muddat saqlanadi
- [ ] Har amal auditga yozilgan

## T-57 · Telegram bot · 24.01 (kontrakt 19.01)

**Maqsad:** xaridor Telegram'dan do'konni ochadi, xodimlar buyurtma va kunlik hisobotni Telegram'da oladi. Qoidalar — `arxitektura.md` 7.12, endpoint'lar — `api.md` 4.13.

1. **Stub (19.01):** `NotificationsService.notifyNewOrder(orderId)`, `notifyOrderStatus(orderId)` — hozircha faqat log; `TelegramService.verifyInitData(initData)`. Husanjon T-59 da chaqiradi.
2. `grammy`, long polling. `TELEGRAM_BOT_TOKEN` bo'sh bo'lsa modul ishga tushmaydi (testlar va lokal shunday ishlaydi). Staging boti va production boti **har xil** (T-42, Ilyos).
3. `/start` buyrug'i:
   - payload'siz — qisqa salom;
   - `s_<slug>` — do'kon nomi va "Do'konni ochish" tugmasi (`web_app: { url: APP_URL/s/<slug> }`); do'kon topilmasa — "Do'kon topilmadi";
   - `link_<kod>` — kod hash'i bo'yicha `TelegramLinkCode` (muddati o'tmagan, ishlatilmagan) → `User.telegramChatId` → "Ulandingiz". Kod bir marta ishlaydi.
4. `POST /api/telegram/link-code`: 8 belgili tasodifiy kod, bazada SHA-256, 10 daqiqa. `DELETE /api/telegram/link`.
5. **`verifyInitData`:** Telegram hujjatidagi algoritm (`secret = HMAC_SHA256("WebAppData", botToken)`, `hash` solishtiruvi `timingSafeEqual` bilan), `auth_date` ≤ 24 soat. Qaytaradi: `{ telegramUserId }` yoki `null`.
6. **Xabarlar:** yangi buyurtma → do'konning `telegramChatId` si bor OWNER va MANAGER'lariga (№, summa, tovarlar soni, panel havolasi); holat → xaridorga ("Buyurtmangiz №15 tasdiqlandi" va hokazo).
7. **Kunlik hisobot** (`@nestjs/schedule`, har kuni 21:00 Toshkent): har faol do'kon OWNER'iga — bugungi savdo, cheklar soni, o'rtacha chek, qarzga berilgan, kam qolgan tovarlar soni. Ma'lumot `tenantPrisma.runAs(storeId, ...)` orqali. Savdosiz kun — xabar yuborilmaydi.
8. Yuborish xatosi logga yoziladi, ilova yiqilmaydi. Logga `initData` va tokenlar yozilmaydi.

**Testlar:** unit — `verifyInitData` (to'g'ri imzo, buzilgan imzo, eski `auth_date`), bog'lash kodi (muddati o'tgan, ikkinchi marta). Bot API'ni mock qiling.

**Qayerdan boshlash:** BotFather'da o'zingizga **shaxsiy sinov boti** oching (token faqat sizning `.env`da) va `/start s_demo-market` ni ishlating. F-2 dagi `notifications/` moduli (grammy, `request_contact`) — yaxshi namuna.

**Qabul mezoni**

- [ ] `t.me/<bot>?start=s_<slug>` do'kon vitrinasini Mini App bo'lib ochadi
- [ ] Xodim Telegram'ni ulaydi va yangi buyurtma xabarini oladi
- [ ] Xaridor buyurtma holati o'zgarganda xabar oladi (Mini App'dan buyurtma bergan bo'lsa)
- [ ] Kunlik hisobot 21:00 da keladi (staging botida sinalgan)
- [ ] Soxta `initData` qabul qilinmaydi; bot token repoda yo'q

## T-70 · Xatolarni tuzatish: auth, tenant, tarif, bot · 31.01

1. QA ro'yxatidagi (Muhammad Tovboyev) sizning modullaringizga oid xatolar ustuvorlik bo'yicha: avval kritik, keyin yuqori. **Do'konlar ajratilishiga oid har qanday xato — kritik.**
2. Har tuzatish — alohida PR (`fix/T-70-...`). Avval xatoni qaytaradigan test, keyin tuzatish.
3. 28.01 dan keyin sxema o'zgarishi faqat Ilyos ruxsati bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Har tuzatishga test yoki QA'ning qayta tekshiruvi bor

---

## Yetakchi sifatida

- `backend/prisma/` va backend arxitekturasi bo'yicha qarorlar sizda. Har bir migratsiyani siz ko'rasiz (`DROP CONSTRAINT` yo'qligini tekshirib).
- Har PR'da birinchi savolingiz: "**Bu so'rov boshqa do'kon ma'lumotini qaytarishi mumkinmi?**" — ayniqsa `$queryRaw` bor joylarda.
- Har seshanba Ilyosga 3 qator: nima tayyor, nima kechikyapti, qanday xavf bor.
- Backend jamoadoshlari qotib qolsa — birinchi yordam sizdan.
- H2 (T-11 + T-12 + T-13) haftangiz og'ir. Kechikish xavfini 26.12 da Ilyosga ayting.
