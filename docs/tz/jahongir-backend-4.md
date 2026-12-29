# TZ: Jahongir (Soliyev) — Backend-4

| | |
| --- | --- |
| **Rol** | Backend: kirish va sessiyalar; xodimlar, filiallar va sozlamalar; mijozlar va qarz daftar; yetkazib beruvchilar; xarajatlar; hisobotlar va dashboard. Frontend: mijozlar va yetkazib beruvchilar sahifalari, mijoz kartasi |
| **Modullar** | `auth/` (kirish va sessiyalar — T-11), `users/`, `store/`, `customers/`, `suppliers/`, `expenses/`, `reports/`; frontend: `pages/customers/`, `pages/suppliers/` |
| **Review juftligi** | Muhammadali. Frontend sahifalaringizni (T-39, T-53) Dalerjon ham ko'radi |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 4, 5 (frontend), 6, 7.1, 7.5, 7.8–7.10, 7.13, 9, 10.1-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.1, 4.3, 4.4, 4.8–4.11 |

Siz do'kon egasining "daftari"siz: kim ishlaydi, kim qancha qarz, kimga qancha qarzmiz, pul qayerga ketdi va oy oxirida qancha foyda qoldi. Hisobotlardagi raqam sotuvlar va kassa bilan **tiyin-tiyinigacha** mos kelishi kerak — aks holda ega tizimga ishonmaydi.

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-11 | Kirish va sessiyalar (telefon bilan) | 30.12 | 02.01 | Dalerjon (T-18) |
| T-16 | Xodimlar API | 24.12 | 28.12 | Dalerjon (T-19) |
| T-17 | Filiallar va do'kon sozlamalari API | 25.12 | 29.12 | Dalerjon (T-19) |
| T-28 | Mijozlar va yetkazib beruvchilar API | 31.12 | 06.01 | o'zingiz (T-39), Muhammadali (T-33), Husanjon (T-29, T-59) |
| T-35 | Qarz daftar va to'lovlar API | 08.01 | 12.01 | o'zingiz (T-53) |
| T-39 | Mijozlar va yetkazib beruvchilar sahifalari | — | 08.01 | Niginaxon (T-37) |
| T-47 | Xarajatlar API | 14.01 | 16.01 | Umidjon (T-54) |
| T-48 | Hisobotlar API | 15.01 | 20.01 | Umidjon (T-65), o'zingiz (T-61) |
| T-53 | Mijoz kartasi: qarz daftar va to'lov | — | 14.01 | Demo 20.01 |
| T-61 | Dashboard API | 21.01 | 23.01 | Umidjon (T-66) |
| T-73 | Xatolarni tuzatish: xodim, mijoz, qarz, hisobot | — | 31.01 | Pilot |

---

## T-11 · Kirish va sessiyalar (telefon bilan) · 02.01 (kontrakt 30.12)

> **28.12 dagi taqsimot:** bu task Behruzbekdan sizga o'tdi. Avvalgi muddat — 26.12, yangisi — 02.01.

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

## T-16 · Xodimlar API · 28.12 (kontrakt 24.12)

**Maqsad:** do'kon egasi kassir va omborchilarni qo'shadi. Endpoint'lar — `api.md` 4.3, ruxsatlar — `arxitektura.md` 9.

1. CRUD + bloklash, blokdan chiqarish, parolni tiklash.
2. Qoidalar:
   - telefon normallashtiriladi, platforma bo'yicha unique → `409 PHONE_TAKEN`;
   - `role`: `OWNER` va `SUPER_ADMIN` yaratib bo'lmaydi (`403`); MANAGER faqat CASHIER va STOREKEEPER yaratadi va boshqaradi;
   - CASHIER va STOREKEEPER uchun `branchId` majburiy va shu do'konniki;
   - yangi xodim — `mustChangePassword = true`; parol `common/password.ts` bilan hash.
3. **Bloklash:** o'zini va OWNER'ni bloklab bo'lmaydi; `AuthService.revokeAllSessions(userId)` (T-11 — 28.12 dan o'zingizda). Parolni tiklashda ham sessiyalar yopiladi.
4. Javobda hech qachon `passwordHash` yo'q.
5. Audit: yaratish, rol yoki filial o'zgarishi, bloklash, parolni tiklash.
6. Tenant va rollar e2e jadvallariga o'z endpoint'laringizni qo'shing.

**Qayerdan boshlash:** F-2 dagi `users/` moduli (`LAST_ADMIN`, sessiya bekor qilish) — juda yaqin namuna. Farqi: telefon login, `branchId`, `storeId`.

**Qabul mezoni**

- [ ] Ega kassir va omborchi qo'shadi, ular kira oladi (birinchi kirishda parolni almashtiradi)
- [ ] Menejer ega yoki boshqa menejerni o'zgartira olmaydi
- [ ] Bloklangan xodimning sessiyasi darhol yopiladi
- [ ] Boshqa do'konning xodimi `404`

## T-17 · Filiallar va do'kon sozlamalari API · 29.12 (kontrakt 25.12)

**Maqsad:** filiallar va do'konning hamma sozlamalari. Endpoint'lar — `api.md` 4.4, maydonlar — `arxitektura.md` 6.2 (`Store`).

1. **Filiallar:** CRUD (o'chirish — `isActive`). Oxirgi faol filial → `422 LAST_BRANCH`. `onlineBranchId` bo'lgan filialni nofaol qilishdan oldin boshqasini tanlash kerak (`422`). CASHIER va STOREKEEPER — faqat o'z filialini ko'radi.
2. **Sozlamalar:** `GET /store` (hamma), `PATCH /store` (OWNER):
   - `slug` o'zgarsa — T-12 dagi slug qoidalari (`auth/slug.ts`), band → `409`; `GET /store/slug-available`;
   - `cashierMaxDiscountPercent` 0–100; `receiptWidth` 58 yoki 80; `deliveryFee`, `minOrderAmount` ≥ 0;
   - `onlineOrdersEnabled: true` → `PlanLimitsService.assertFeature('onlineOrders')` (T-26 dan keyin) va `onlineBranchId` majburiy;
   - `vitrinaUrl` va `telegramUrl` — `APP_URL` va `TELEGRAM_BOT_USERNAME` dan hisoblanadi.
3. Audit: sozlama o'zgarishi (eski va yangi qiymat).

**Qabul mezoni**

- [ ] Filial qo'shiladi va nofaol qilinadi, oxirgisini o'chirib bo'lmaydi
- [ ] Sozlamalar saqlanadi va tekshiriladi; faqat OWNER o'zgartiradi
- [ ] Slug o'zgarsa vitrina havolasi yangisiga o'tadi

## T-28 · Mijozlar va yetkazib beruvchilar API · 06.01 (kontrakt 31.12)

**Maqsad:** mijozlar (qarz bilan) va yetkazib beruvchilar ro'yxati. Endpoint'lar — `api.md` 4.8 va 4.9 (ledger va to'lovlarsiz), qoidalar — `arxitektura.md` 7.8, 7.9.

1. **Mijozlar:** CRUD; telefon normallashtiriladi va do'kon ichida unique; qidiruv — ism yoki telefon; `hasDebt=true`.
2. **Qarz** — 7.8 formulasi, bazada saqlanmaydi. Ro'yxatda har mijozning `debt` i **bitta SQL** bilan (`$queryRaw` + `"storeId"` qo'lda!, yoki `groupBy` + birlashtirish), N+1 emas. `totals.debt`.
3. **Interfeys (31.12):**
   - `CustomersService.getDebt(customerId, tx?)`;
   - `assertCanTakeDebt(tx, customerId, amount)` — mijoz faol; `debtLimit` bo'lsa `qarz + amount ≤ debtLimit` → aks holda `422 DEBT_LIMIT_EXCEEDED`; mijoz qatorini `FOR UPDATE` bilan qulflaydi (ikki kassir bir vaqtda limitni buzmasligi uchun);
   - `findOrCreateByPhone(tx, { fullName, phone })` — onlayn buyurtma uchun (Husanjon).
4. CASHIER `debtLimit` ni bera olmaydi va o'zgartira olmaydi.
5. **Yetkazib beruvchilar:** CRUD; ro'yxatda `debt` (7.9: o'tkazilgan kirimlar − to'lovlar).
6. Tenant e2e jadvaliga qo'shing — **`$queryRaw` bor joylarni albatta**.

**Testlar:** unit — qarz: qarzga sotuv 100 000, to'lov 30 000, `DEBT` qaytarish 20 000 → 50 000; limit chegarasida. E2E — A do'kondagi qarzli mijoz B do'kon ro'yxatida chiqmaydi.

**Qabul mezoni**

- [ ] Mijoz va yetkazib beruvchi qo'shiladi, qidiriladi
- [ ] Qarz to'g'ri hisoblanadi va ro'yxatda bitta so'rov bilan keladi
- [ ] Qarz limiti parallel sotuvda ham buzilmaydi
- [ ] Xom SQL'larda `storeId` bor (tenant testi)

## T-35 · Qarz daftar va to'lovlar API · 12.01 (kontrakt 08.01)

**Maqsad:** mijoz qarzini to'laydi, biz yetkazib beruvchiga to'laymiz, hammasi daftarda ko'rinadi. Endpoint'lar — `api.md` 4.8, 4.9 (ledger va to'lovlar).

1. **Mijoz to'lovi:** `@IdempotencyKey()` (Muhammadali T-06); `0 < amount ≤ qarz` → aks holda `422 PAYMENT_EXCEEDS_DEBT`; `CASH` → `ShiftService.requireOpenShift()` va `shiftId`; mijoz qatori `FOR UPDATE`; javobda `debtAfter`.
2. **Yetkazib beruvchiga to'lov:** OWNER, MANAGER; `0 < amount ≤ qarzimiz`; `fromShift: true` va `CASH` → ochiq smena va `shiftId`.
3. **Daftar (ledger):** vaqt bo'yicha tartiblangan yozuvlar va har qatorda `balanceAfter`. Mijoz: qarzga sotuv (+), `DEBT` qaytarish (−), to'lov (−). Yetkazib beruvchi: o'tkazilgan kirim (+), to'lov (−). `from` berilsa — boshlang'ich qoldiq birinchi qatorda.
4. Audit: har to'lov.

**Testlar:** ledger oxirgi qatoridagi `balanceAfter` = `getDebt()`; bir xil `Idempotency-Key` → bitta to'lov; qarzdan katta to'lov → `422`.

**Qabul mezoni**

- [ ] Qarz to'lovi qabul qilinadi, naqd bo'lsa smenaga tushadi
- [ ] Daftar oxiridagi qoldiq mijozning qarziga teng (test)
- [ ] Ikki marta bosish dublikat to'lov yaratmaydi

## T-39 · Mijozlar va yetkazib beruvchilar sahifalari · 08.01

> **28.12 dagi taqsimot:** bu task Umidjondan sizga o'tdi.

**Kimdan kutasiz:** o'zingiz (T-28, kontrakt 31.12), Muhammad Tovboyev (T-24)

**Maqsad:** mijozlar ro'yxati (qarz bilan) va yetkazib beruvchilar. API — `api.md` 4.8, 4.9 (T-28), dizayn — T-24.

1. **`/customers`:** jadval — ism, telefon, qarz (qizil, katta birinchi bo'lishi mumkin), limit, holat; qidiruv; "Faqat qarzdorlar" filtri; ostida jami qarz. Qo'shish va tahrir — drawer (`debtLimit` maydoni CASHIER'ga ko'rinmaydi; "Limitsiz" / "Qarzga bermaslik" / summa).
2. **`/suppliers`:** jadval — nom, telefon, bizning qarzimiz; qo'shish va tahrir.
3. Qator bosilsa — kartaga o'tadi (T-53).

**Qabul mezoni**

- [ ] Mijoz va yetkazib beruvchi qo'shiladi va topiladi
- [ ] Qarz ro'yxatda ko'rinadi, jami to'g'ri
- [ ] Kassir qarz limitini ko'rmaydi va o'zgartira olmaydi

## T-47 · Xarajatlar API · 16.01 (kontrakt 14.01)

**Maqsad:** ijara, oylik, transport — hamma xarajat. Endpoint'lar — `api.md` 4.10, qoidalar — `arxitektura.md` 7.10.

1. Toifalar CRUD (ro'yxatdan o'tishda 5 tasi avtomatik yaratilgan — T-12).
2. Xarajat: `amount > 0`; `spentAt` standart — bugun (Toshkent kuni, `common/time.ts`); `fromShift` + `CASH` → ochiq smena. CASHIER — faqat `CASH` + `fromShift: true`.
3. Ro'yxat: `totals.amount` va `totals.byCategory` (bekor qilinganlar hisobga kirmaydi; `includeCancelled=true` — ro'yxatda ko'rinadi).
4. Bekor qilish — faqat OWNER, sabab majburiy.

**Qabul mezoni**

- [ ] Xarajat qo'shiladi, kassadan naqd bo'lsa smenaga bog'lanadi
- [ ] Bekor qilingan xarajat jami summalarga va smena kassasiga kirmaydi
- [ ] Kassir faqat smenasidan naqd xarajat qo'sha oladi

## T-48 · Hisobotlar API · 20.01 (kontrakt 15.01)

**Maqsad:** ega savdo, foyda va qoldiqni ko'radi. Endpoint'lar — `api.md` 4.11.

1. Kun chegaralari — faqat `common/time.ts` (Toshkent). Davr ≤ 366 kun, `from > to` yoki noto'g'ri sana → `400`.
2. **Formulalar** (har birini fayl boshida izoh bilan yozing):
   - `revenue` = Σ `Sale.total` (`deliveryFee` siz); `returns` = Σ `SaleReturn.amount`; `net = revenue − returns`;
   - `byMethod` — Σ `cashAmount`, `cardAmount`, `transferAmount`, `debtAmount`;
   - `costOfGoods` = Σ (`SaleItem.costPrice × quantity`) − Σ `SaleReturnItem.costAmount`;
   - `grossProfit = net − costOfGoods`; `netProfit = grossProfit − expenses` (bekor qilinmagan).
3. Hamma hisobot **bitta yoki ikkita SQL** bilan (`$queryRaw`, `GROUP BY`, `"storeId" = ${storeId}` **qo'lda**), JavaScript'da sikl bilan yig'ish emas.
4. `sales-daily` — davrdagi har kun, savdosiz kunlar nollar bilan (`generate_series`).
5. Foyda va tovar qiymati — faqat OWNER (`403` yoki `null` — `api.md` dagidek).
6. **Excel** (`format=xlsx`, `exceljs`): sarlavha qatori qalin, pul ustunlari `# ##0` formatida, fayl nomi `api.md` dagidek.

**Testlar** (haqiqiy baza bilan, `test/reports.integration`): kun chegarasi (23:50 va 00:10 Toshkent — har xil kun); `Σ sales-daily.net` = `summary` kunlari yig'indisi; chegirmali va qaytarilgan chek bilan foyda; boshqa do'konning sotuvlari hisobotga kirmaydi.

**Qayerdan boshlash:** F-2 dagi `reports/` moduli (kunlik tushum, Excel, `reports.integration.mjs`) — tayyor namuna.

**Qabul mezoni**

- [ ] Hisobot raqamlari sotuvlar, qaytarishlar va xarajatlar bilan mos (integratsion test)
- [ ] Toshkent kuni chegarasi to'g'ri
- [ ] Excel fayllar ochiladi va raqamlar JSON bilan bir xil
- [ ] Foyda faqat egaga ko'rinadi

## T-53 · Mijoz kartasi: qarz daftar va to'lov · 14.01

> **28.12 dagi taqsimot:** bu task Umidjondan sizga o'tdi.

**Kimdan kutasiz:** o'zingiz (T-35, kontrakt 08.01)

**Maqsad:** "qarz daftar" — kim qachon qancha olgan va to'lagan. API — `api.md` 4.8 (ledger, payments — T-35).

1. **`/customers/:id`:** yuqorida — ism, telefon (qo'ng'iroq), qarz (katta), limit; tablar:
   - **Qarz daftar:** sana, nima (sotuv — chek raqami bosilsa ochiladi; qaytarish; to'lov), summa (+ qizil / − yashil), qoldiq; davr filtri;
   - **Xaridlar:** shu mijozning cheklari (`GET /sales?customerId=`).
2. **"Qarz to'lovi"** tugmasi: summa ("Hammasi" tugmasi bilan), usul, izoh; `Idempotency-Key` (oyna ochilganda yaratiladi, qayta urinishda o'sha); naqd va smena yo'q → `SHIFT_REQUIRED` → "Avval kassada smenani oching". Muvaffaqiyat → kichik chek (ixtiyoriy chop etish) va yangi qarz.
3. **`/suppliers/:id`:** daftar (kirimlar + to'lovlar) va "To'lov" (OWNER, MANAGER; "Kassadan naqd" belgisi).

**Qabul mezoni**

- [ ] Daftardagi oxirgi qoldiq kartadagi qarzga teng
- [ ] Qarz to'lovi qabul qilinadi, ikki marta bosilsa ikkita yozilmaydi
- [ ] Yetkazib beruvchiga to'lov qilinadi va daftarda ko'rinadi

## T-61 · Dashboard API · 23.01 (kontrakt 21.01)

**Maqsad:** ega ilovani ochganda bir qarashda hamma narsa. Endpoint — `GET /api/dashboard`.

1. `today` — T-48 dagi `summary` funksiyasi qayta ishlatiladi; `last7Days`; `topProducts7d` (5 ta); `lowStockCount`; `customersDebt`, `suppliersDebt`; `pendingOrders` (NEW + CONFIRMED + READY); `openShifts`.
2. Jami 500 ms dan tez (seed bazasida o'lchang); kerak bo'lsa so'rovlarni `Promise.all` bilan parallel.

**Qabul mezoni**

- [ ] Dashboard ma'lumotlari hisobot endpoint'lari bilan bir xil raqam beradi
- [ ] Javob seed bazasida 500 ms dan tez

## T-73 · Xatolarni tuzatish: xodim, mijoz, qarz, hisobot · 31.01

1. QA ro'yxatidagi sizning modullaringizga oid xatolar: avval kritik, keyin yuqori. Qarz yoki hisobot raqami noto'g'ri chiqadigan xato — kritik.
2. Har tuzatish — alohida PR (`fix/T-73-...`), avval xatoni qaytaradigan test.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Har tuzatishga test yoki QA'ning qayta tekshiruvi bor

---

## Eslatmalar

- Sizda modul ko'p (6 ta), lekin har biri o'rtacha. H2 da ikkita task bor (T-16, T-17) — Dalerjon Demo №1 uchun ikkalasini kutyapti, kontraktlarni 24–25.12 da bering.
- `$queryRaw` ni eng ko'p siz yozasiz (qarz, hisobotlar). Har birida `"storeId"` — review'da birinchi shu tekshiriladi.
- 28.12 dan sizda T-11 (kirish va sessiyalar) ham bor: kontraktini (30.12) Dalerjon T-18 uchun kutyapti. `auth/` papkasida Muhammadali ham ishlaydi (T-12, T-13) — bitta faylga ikkalangiz tegadigan bo'lsangiz, oldindan kelishing.
- T-39 va T-53 — frontend sahifalari, o'z API'ngiz (T-28, T-35) ustida. Boshlashdan oldin Dalerjonning skeletini (T-07) va `frontend/src/` tuzilmasini o'qing; umumiy komponentlar — Niginaxonda (T-22). Savol bo'lsa — Dalerjonga.
