# TZ: Husanjon — Backend-2

| | |
| --- | --- |
| **Rol** | Backend: baza sxemasi; tovar katalogi, ombor (qoldiq, kirim, inventarizatsiya) va onlayn buyurtmalar. Frontend: toifalar, tovarlar, kirim va qoldiq sahifalari |
| **Modullar** | `backend/prisma/`, `src/prisma/tenant-models.ts`, `catalog/`, `stock/`, `orders/`; frontend: `pages/products/`, `pages/categories/`, `pages/stock/`, `pages/receipts/` |
| **Review juftligi** | Behruzbek. Frontend sahifalaringizni (T-20, T-29) Dalerjon ham ko'radi; `backend/prisma/` PR'ingizni — Ilyos |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 4, 5 (frontend), 6, 7.3, 7.4, 7.11, 10.1, 12-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.5, 4.6, 4.12 |

Siz do'konning "omboriga" javobgarsiz: qaysi tovar qancha bor, qayerdan keldi, qayerga ketdi. **Qoldiqqa faqat sizning `StockService` yozadi** — sotuv ham, qaytarish ham, buyurtma ham shu orqali o'tadi. Shuning uchun `StockService` — loyihaning eng ko'p ishlatiladigan va eng yaxshi testlangan joyi bo'lishi kerak.

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-05 | Baza sxemasi, migratsiya va seed | — | 30.12 | Butun backend |
| T-14 | Toifalar va tovarlar API | 24.12 | 29.12 | o'zingiz (T-20), Muhammadali (T-33) |
| T-20 | Toifalar va tovarlar sahifalari | — | 04.01 | Demo 06.01 |
| T-27 | Qoldiq, harakatlar va kirim API | 31.12 | 05.01 | o'zingiz (T-29), Muhammadali (T-33) |
| T-29 | Kirim va qoldiq sahifalari | — | 06.01 | — |
| T-32 | Hisobdan chiqarish va inventarizatsiya API | 08.01 | 13.01 | Muhammad Majidov (T-50) |
| T-44 | Tovar rasmi va Excel import API | 14.01 | 17.01 | Muhammad Majidov (T-51, T-63) |
| T-45 | Filiallararo ko'chirish API (past ustuvorlik) | 15.01 | 19.01 | Muhammad Majidov (T-51) |
| T-58 | Vitrina ochiq API | 19.01 | 22.01 | Muhammad Majidov (T-63) |
| T-59 | Onlayn buyurtmalar API | 19.01 | 24.01 | Dalerjon (T-62), Muhammad Majidov (T-63), Niginaxon (T-64) |
| T-71 | Xatolarni tuzatish: katalog, ombor, buyurtma | — | 31.01 | Pilot |

---

## T-05 · Baza sxemasi, migratsiya va seed · 30.12

> **28.12 dagi taqsimot:** bu task Behruzbekdan sizga o'tdi. Avvalgi muddat — 23.12, yangisi — 30.12.

**Maqsad:** 31 jadvalli sxema, migratsiyalar va soxta ma'lumot. Butun jamoa shu bazada ishlaydi.

1. Skeletdagi `backend/prisma/schema.prisma` da faqat `User` va `RefreshToken` bor. 6.1-bo'limdagi enum'lar va 6.2-bo'limdagi hamma modelni yozing: bog'lanishlar, `@@index`, `@@unique`.
   - Har model (Store, RefreshToken, SubscriptionPayment'dan tashqari) — `storeId Int` + `store Store @relation(...)` + `@@index([storeId])`.
   - Do'kon ichida unique kalitlar — `@@unique([storeId, barcode])`, `@@unique([storeId, number])` va hokazo.
   - Miqdor — `Decimal @db.Decimal(12, 3)`. Pul — `Int`. `spentAt` — `@db.Date`. `StoreCounter` — `@@id([storeId, key])`.
2. Skeletda `init` migratsiyasi bor (`User`, `RefreshToken`). Sizniki — keyingisi: `npx prisma migrate dev --create-only --name schema`.
   - `User` ga majburiy `phone` qo'shiladi, skelet seed'idagi soxta xodimlar (`owner`, `cashier` ...) unga xalaqit beradi. Yaratilgan `migration.sql` boshiga `DELETE FROM "RefreshToken"; DELETE FROM "User";` yozing, keyin `npx prisma migrate dev`. Staging'da ham shu ishlaydi.
   - `username` o'chgani uchun skeletdagi `auth.service.ts`, DTO'lar va seed **shu PR'da** `phone` ga o'tkaziladi (T-11 ning 1-bandi — Jahongirga xabar bering), aks holda CI qizil bo'ladi.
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

## T-14 · Toifalar va tovarlar API · 29.12 (kontrakt 24.12)

**Maqsad:** do'kon o'z tovarlarini kiritadi va topadi. Endpoint'lar — `api.md` 4.5 (rasm va importdan tashqari), qoidalar — `arxitektura.md` 7.3.

1. **Toifalar:** CRUD (o'chirish yo'q — `isActive`). Ro'yxatda `productCount`.
2. **Tovarlar:** yaratish, tahrir, ro'yxat, bitta tovar.
   - `unit`, `salePrice ≥ 0`, `minStock` (birlikka mos miqdor — `assertQuantity`, Muhammadali T-06).
   - `barcode` — faqat raqam va harf, 4–32 belgi, bo'shliqsiz; do'kon ichida band → `409 BARCODE_TAKEN`. `sku` ham unique.
   - `costPrice` qabul qilinmaydi (DTO'da yo'q) — u kirimdan keladi.
   - CASHIER uchun javobda `costPrice: null`.
   - Narx o'zgarsa — `AuditService.log({ action: 'PRICE_CHANGE', before, after })`.
3. **Qidiruv** (`search`): shtrix-kod yoki artikulga to'liq mos kelsa — birinchi; aks holda nom bo'yicha (katta-kichik harf farqsiz, `contains`). Tartib: nom.
4. **`branchId` berilsa** — har tovarga `stock: { quantity, reserved, available }` (bitta qo'shimcha so'rov, N+1 emas). `lowStock=true` — `quantity ≤ minStock` bo'lganlar.
5. `GET /products/by-barcode/:barcode` — kassa skaneri uchun, tez (index bor).
6. `POST /products/:id/generate-barcode` — ichki EAN-13: `200` + id (9 xona) + nazorat raqami. Funksiya `catalog/ean13.ts`, unit testi bilan.
7. **Interfeys (26.12):** `CatalogService.getForSale(productIds)` → `{ id, name, unit, salePrice, costPrice, isActive, showOnline }[]` — Muhammadali sotuvda ishlatadi.
8. Tarif limiti chaqiruvini (`assertCanAdd(..., 'products')`) Behruzbek T-26 da qo'shadi — joyini qoldiring.
9. Tenant va rollar e2e jadvallariga o'z endpoint'laringizni qo'shing.

**Testlar:** unit — EAN-13 nazorat raqami (ma'lum kodlar: `4006381333931`), shtrix-kod dublikati, `PIECE` tovarga `minStock: 1.5` → `422`. E2E — boshqa do'konning tovari `404`; kassir tovar yarata olmaydi (`403`).

**Qayerdan boshlash:** kontrakt PR'i birinchi (24.12) — sahifa (T-20, 28.12 dan o'zingizda) shu kontrakt ustiga quriladi. Keyin toifalar (oddiy CRUD: controller → service → Prisma; tuzilmasi `health/` va `auth/` dagidek, to'liq namuna — F-2 dagi [`chairs` moduli](https://github.com/suyunovdev/Dental/tree/main/backend/src/chairs)), keyin tovarlar.

**Qabul mezoni**

- [ ] Toifa va tovar qo'shiladi, tahrirlanadi, nofaol qilinadi
- [ ] Shtrix-kod do'kon ichida unique, boshqa do'konda xuddi shu kod bo'lishi mumkin
- [ ] Qidiruv shtrix-kod, artikul va nom bo'yicha ishlaydi
- [ ] Kassir tannarxni ko'rmaydi
- [ ] Narx o'zgarishi auditga yoziladi

## T-20 · Toifalar va tovarlar sahifalari · 04.01

> **28.12 dagi taqsimot:** bu task Muhammad Majidovdan sizga o'tdi. Avvalgi muddat — 30.12, yangisi — 04.01.

**Kimdan kutasiz:** o'zingiz (T-14, kontrakt 24.12), Dalerjon (T-09)

**Maqsad:** ega tovarlarni tez kiritadi va topadi. API — `api.md` 4.5 (o'zingizning T-14).

1. **`/categories`:** jadval (nom, tartib, tovarlar soni, holat), qo'shish va tahrir — modal.
2. **`/products`:** jadval — nom, toifa, shtrix-kod, birlik, narx, tannarx (CASHIER'da ustun yo'q), joriy filialdagi qoldiq (`useBranch()`), holat. Qidiruv (debounce 300 ms) — nom, shtrix-kod yoki artikul; toifa, "kam qolgan", "vitrinada" filtrlari; sahifalash URL'da (`useTableParams`).
3. **Tovar drawer'i** (qo'shish va tahrir): nom, toifa, shtrix-kod (skaner bilan ham to'ldiriladi — maydonda turganda skanerlash), artikul, birlik, sotuv narxi (`MoneyInput`), kam qolgan chegarasi (`QuantityInput` — birlikka qarab), vitrinada ko'rsatish, tavsif. "Shtrix-kod yaratish" tugmasi (kodi yo'q tovarda). `BARCODE_TAKEN` → maydon ostida xato.
4. **Tezkor kiritish:** drawer'da "Saqlash va yana qo'shish" — forma tozalanadi, toifa va birlik saqlanib qoladi. `Enter` — saqlash.
5. Narx o'zgarganda tasdiq so'ramaydi, lekin "Narx o'zgardi: 12 000 → 13 500" xabari chiqadi.

**Qabul mezoni**

- [ ] Toifa va tovar qo'shiladi, tahrirlanadi, nofaol qilinadi
- [ ] Qidiruv shtrix-kod, artikul va nom bo'yicha ishlaydi; filtrlar URL'da saqlanadi
- [ ] Kassir tannarxni ko'rmaydi, tahrir tugmalari yo'q
- [ ] 10 ta tovarni sichqonchasiz kiritish mumkin (Tab, Enter)

## T-27 · Qoldiq, harakatlar va kirim API · 05.01 (kontrakt 31.12)

**Maqsad:** qoldiqning yagona manbai va kirim (prixod). Qoidalar — `arxitektura.md` 7.4, endpoint'lar — `api.md` 4.6 (qoldiq, harakatlar, kirim) va `GET /api/pos/catalog`.

1. **`StockService.apply(tx, movement)`** (interfeys, 31.12):
   - `Stock` qatorini `SELECT … FOR UPDATE` bilan qulflaydi (`$queryRaw`, `"storeId"` bilan!). Qator yo'q bo'lsa — yaratadi (`INSERT ... ON CONFLICT DO NOTHING`, keyin qulflaydi);
   - chiqimda: `allowNegativeStock = false` va bo'sh qoldiq (`quantity − reserved`) yetmasa → `422 INSUFFICIENT_STOCK` (`details.items`);
   - `Stock.quantity` yangilanadi, `StockMovement` (`balanceAfter` bilan) yoziladi, yangi qoldiq qaytadi.
   - `applyMany(tx, movements)` — bir nechta tovar: **`productId` bo'yicha tartiblab** qulflaydi (deadlock bo'lmasligi uchun) va yetmagan hamma tovarni bitta xatoda qaytaradi.
   - `getAvailable(branchId, productIds)`.
2. **Kirim:** yaratish (`DRAFT`), to'liq almashtirish (`PUT`, faqat `DRAFT`), o'tkazish, bekor qilish.
   - Qator: `quantity` birlikka mos, `unitCost ≥ 0`, `amount = lineAmount(unitCost, quantity)`, `total` — yig'indi.
   - **O'tkazish** (bitta tranzaksiya): har qator uchun `apply(RECEIPT, +qty, unitCost)` → o'rtacha tannarx (7.4 formulasi; eski qoldiq — hamma filiallar bo'yicha) → `POSTED`, `postedAt`, `postedById`. Ikkinchi marta o'tkazish → `422 DOCUMENT_NOT_DRAFT`.
   - Raqam — `nextNumber(tx, storeId, 'RECEIPT')`.
3. **Qoldiq ro'yxati** (`GET /stock`): `available`, `isLow`, `value = quantity × costPrice` (CASHIER uchun `null`); `totals.value` — faqat OWNER.
4. **Harakatlar tarixi** — `refNumber` bilan (hujjat raqami).
5. **`GET /api/pos/catalog`** — kassa uchun hamma faol tovar bitta ro'yxatda (`available` bilan). 5 000 tovarda ham 300 ms dan tez bo'lsin (bitta so'rov).

**Testlar** (unit, jadval asosida):

| Holat | Kutilgan |
| --- | --- |
| Qoldiq 10, sotuv −3 | qoldiq 7, `balanceAfter` 7 |
| Qoldiq 2, sotuv −5, manfiy taqiqlangan | `422 INSUFFICIENT_STOCK`, hech narsa yozilmaydi |
| Qoldiq 2, sotuv −5, manfiy ruxsat | qoldiq −3 |
| Qoldiq 10, band 8, sotuv −3 | `422` (bo'sh 2) |
| Tannarx: 10 dona × 1 000 bor, kirim 10 × 2 000 | yangi tannarx 1 500 |
| Tannarx: qoldiq −2, kirim 5 × 3 000 | yangi tannarx 3 000 |
| `1,255 kg × 12 990` | `amount` 16 302 |

E2E: oxirgi 1 dona tovarga `Promise.all` bilan ikki `apply` → bittasi o'tadi, ikkinchisi `422`; kirimni o'tkazgandan keyin `Σ StockMovement = Stock.quantity`.

**Qayerdan boshlash:** `StockService.apply` va uning testlarini birinchi yozing (31.12 gacha) — Muhammadali sotuvni shunga quradi. Kirim — keyin.

**Qabul mezoni**

- [ ] Kirim o'tkazilganda qoldiq oshadi va tannarx to'g'ri hisoblanadi
- [ ] Har qoldiq o'zgarishi jurnalda, `balanceAfter` to'g'ri
- [ ] Manfiy qoldiq sozlamasi ishlaydi; parallel chiqim qoldiqni buzmaydi (test)
- [ ] O'tkazilgan kirimni o'zgartirib bo'lmaydi
- [ ] Kassa katalogi bitta so'rovda keladi

## T-29 · Kirim va qoldiq sahifalari · 06.01

> **28.12 dagi taqsimot:** bu task Muhammad Majidovdan sizga o'tdi.

**Kimdan kutasiz:** o'zingiz (T-27, kontrakt 31.12), Jahongir (T-28), Muhammad Tovboyev (T-24)

**Maqsad:** yetkazib beruvchidan kelgan tovarni kiritish va qoldiqni ko'rish. API — `api.md` 4.6 (qoldiq, harakatlar, kirim), dizayn — T-24.

1. **`/receipts`:** ro'yxat (№, sana, filial, yetkazib beruvchi, summa, holat), filtrlar.
2. **`/receipts/new` va `/receipts/:id`** (DRAFT — tahrir, POSTED — faqat ko'rish):
   - yuqorida: filial, yetkazib beruvchi (`SupplierSelect` — Niginaxon T-22; ro'yxatda yo'q bo'lsa — shu yerda qo'shish), izoh;
   - qatorlar jadvali: tovar (`ProductSelect` — qidiruv yoki skaner), miqdor (`QuantityInput`), kirim narxi, summa (avtomatik); qator qo'shish `Enter` bilan;
   - pastda jami; "Qoralama saqlash", "O'tkazish" (tasdiq: "Qoldiqqa qo'shiladi, keyin o'zgartirib bo'lmaydi"), "Bekor qilish".
   - O'tkazilganda: "Qoldiq yangilandi, tannarx qayta hisoblandi".
3. **`/stock`:** qoldiq jadvali — tovar, miqdor, band, bo'sh, kam qolgan belgisi (qizil), tannarx va qiymat (CASHIER'da yo'q); OWNER uchun ostida jami qiymat. Filtrlar: qidiruv, toifa, "faqat kam qolgan".
4. **`/stock/movements`:** harakatlar tarixi — vaqt, tovar, tur (rangli belgi — `labels.ts`), miqdor (+ yashil / − qizil), qoldiq, hujjat (bosilsa ochiladi), xodim.

**Qabul mezoni**

- [ ] Kirim qoralama sifatida saqlanadi va o'tkaziladi, qoldiq sahifasida darhol ko'rinadi
- [ ] O'tkazilgan kirimni o'zgartirib bo'lmaydi (tugmalar yo'q)
- [ ] Har tovarning harakatlar tarixi va hujjatlari ko'rinadi
- [ ] 50 qatorli kirim sekinlashmaydi

## T-32 · Hisobdan chiqarish va inventarizatsiya API · 13.01 (kontrakt 08.01)

**Maqsad:** buzilgan tovarni chiqarish va haqiqiy qoldiqni sanash. Qoidalar — `arxitektura.md` 7.4.

1. **Hisobdan chiqarish:** `reason` majburiy (3–200 belgi); bitta tranzaksiyada `WriteOff` + har qator `apply(WRITE_OFF, −qty, unitCost = tannarx)`. Bu yerda `allowNegativeStock`dan qat'i nazar manfiyga tushib bo'lmaydi.
2. **Inventarizatsiya:**
   - Yaratish: filialdagi (yoki `categoryId` dagi) hamma faol tovar uchun `InventoryItem` (`countedQty = null`). Shu filialda ochiq (`DRAFT`) inventarizatsiya bor bo'lsa → `409`.
   - Ko'rish: har qatorda `currentQty` — hozirgi qoldiq.
   - Sanash: `PATCH /items` — qisman saqlash mumkin, faqat `DRAFT`.
   - **Yakunlash** (OWNER, MANAGER): sanalmagan qator bor → `422 INVENTORY_NOT_COUNTED` (`details.count`); bitta tranzaksiyada har qator: `expectedQty` = hozirgi qoldiq, `difference`, farq ≠ 0 bo'lsa `apply(ADJUSTMENT, difference)` → `POSTED`.
   - Bekor qilish — faqat `DRAFT`.

**Testlar:** unit — farq hisobi (+, −, 0); sanash paytida sotuv bo'lgan holat (yaratishda 10, sanalgan 8, yakunlashdan oldin 1 dona sotildi → `expectedQty` 9, farq −1). E2E — STOREKEEPER yakunlay olmaydi (`403`).

**Qayerdan boshlash:** hisobdan chiqarish kichik — undan boshlang, keyin inventarizatsiya.

**Qabul mezoni**

- [ ] Hisobdan chiqarilgan tovar qoldiqdan ayiriladi, sababi saqlanadi
- [ ] Inventarizatsiya farqlari qoldiqqa to'g'ri tushadi
- [ ] Sanash paytidagi sotuv farqni buzmaydi (test)
- [ ] Yakunlangan inventarizatsiyani o'zgartirib bo'lmaydi

## T-44 · Tovar rasmi va Excel import API · 17.01 (kontrakt 14.01)

**Maqsad:** vitrina uchun rasm va yuzlab tovarni bir daqiqada kiritish. Qoidalar — `arxitektura.md` 7.3.

1. **Rasm:** `multipart`, ≤ `MAX_IMAGE_MB`; tur **birinchi baytlardan** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WEBP `RIFF....WEBP`) — aks holda `415`; diskda `UPLOAD_DIR/products/<uuid>.<ext>`; eski rasm almashtirilganda diskdan o'chiriladi.
2. `GET /api/public/images/:key` — ochiq; `key` faqat `[a-f0-9-]+\.(jpg|png|webp)` (yo'l bilan hujum bo'lmasligi uchun); `X-Content-Type-Options: nosniff`, `Cache-Control: public, max-age=86400`.
3. **Import:** `assertFeature('import')`; `.xlsx` ≤ 2 MB, ≤ 5 000 qator (`exceljs`); formula emas — qiymat o'qiladi.
   - Har qator: nom majburiy, narx ≥ 0, birlik (`dona`, `kg`, `litr`, `metr` yoki `PIECE`...) → `Unit`.
   - Shtrix-kod bo'yicha tovar topilsa — yangilanadi (nom, narx, toifa, birlik, `minStock`); yo'q bo'lsa — yaratiladi. Toifa nomi topilmasa — yaratiladi.
   - `dryRun=true` — hech narsa yozilmaydi, natija bir xil shaklda.
   - Haqiqiy import bitta tranzaksiyada; tarif limiti oshsa — hech narsa yozilmaydi (`422 PLAN_LIMIT_REACHED`).
   - Xato qatorlar `errors: [{ row, message }]` da, qolganlari import bo'ladi.
4. `GET /products/import/template` — namunaviy `.xlsx` (ustunlar va 2 ta misol qator).

**Testlar:** unit — tur aniqlash (`.jpg` nomli PDF → `415`); import: bitta fayl ichida 3 yangi, 2 yangilanadigan, 1 xato qator; `dryRun` bazaga yozmaydi.

**Qayerdan boshlash:** F-2 dagi `files/` moduli (fayl turini baytlardan aniqlash) — tayyor namuna.

**Qabul mezoni**

- [ ] Rasm yuklanadi va vitrinada ochiq ko'rinadi; boshqa turdagi fayl rad etiladi
- [ ] Excel'dan import: `dryRun` ko'rsatadi, haqiqiy import yaratadi va yangilaydi
- [ ] Xato qatorlar raqami bilan qaytadi
- [ ] FREE tarifda import yopiq

## T-45 · Filiallararo ko'chirish API · 19.01 (kontrakt 15.01) · past ustuvorlik

T-44 tayyor va kritik xato bo'lmasagina boshlanadi. Vaqt yetmasa — birinchi qisqartiriladigan task.

1. `fromBranchId ≠ toBranchId`, ikkalasi shu do'konniki va faol. STOREKEEPER — faqat o'z filialidan (`assertBranch`).
2. Bitta tranzaksiyada: `StockTransfer` + har qator `apply(TRANSFER_OUT, −qty)` (manfiyga tushmaydi) va `apply(TRANSFER_IN, +qty)`. Tannarx o'zgarmaydi.

**Qabul mezoni**

- [ ] Tovar bir filialdan ayirilib, ikkinchisiga qo'shiladi — bitta tranzaksiyada
- [ ] Qoldiqdan ko'p ko'chirib bo'lmaydi

## T-58 · Vitrina ochiq API · 22.01 (kontrakt 19.01)

**Maqsad:** xaridor do'konning tovarlarini ko'radi. Endpoint'lar — `api.md` 4.12 (ochiq qism).

1. Tokensiz (`@Public()`). Do'kon `slug` bo'yicha xom `PrismaService` bilan topiladi, keyin `tenantPrisma.runAs(store.id, ...)`.
2. Do'kon yo'q yoki `BLOCKED` → `404`.
3. Faqat faol va `showOnline` tovarlar; `inStock` — `onlineBranchId` filialidagi bo'sh qoldiq > 0. **Aniq qoldiq va tannarx qaytmaydi.**
4. `acceptsOrders` = `onlineOrdersEnabled` **va** tarif ruxsat beradi **va** `onlineBranchId` bor.
5. Ochiq endpoint'larni tenant e2e testiga qo'shing: A do'kon slug'i bilan B do'konning tovari chiqmaydi.

**Qabul mezoni**

- [ ] Vitrina faqat shu do'konning ko'rsatiladigan tovarlarini ko'rsatadi
- [ ] Javobda tannarx, aniq qoldiq, xodim ma'lumoti yo'q
- [ ] Bloklangan do'kon vitrinasi `404`

## T-59 · Onlayn buyurtmalar API · 24.01 (kontrakt 19.01)

**Maqsad:** buyurtma vitrinadan xodimgacha va sotuvgacha. Qoidalar — `arxitektura.md` 7.11, endpoint'lar — `api.md` 4.12.

1. **Yaratish** (ochiq): 7.11 dagi tekshiruvlar tartibi bilan. Limit — 10 daqiqada 5 (`@Throttle`). ≤ 30 qator, bir tovar bir marta.
   - Mijoz: `CustomersService.findOrCreateByPhone()` (Jahongir).
   - `telegramInitData` bo'lsa — `TelegramService.verifyInitData()` (Behruzbek); to'g'ri bo'lsa `source = TELEGRAM`, `telegramChatId`.
   - `publicToken` — `crypto.randomUUID()`. Raqam — `nextNumber('ORDER')`.
   - Keyin: `NotificationsService.notifyNewOrder(order.id)` (xato bersa ham buyurtma saqlanadi).
2. **Holatlar** — o'tishlar jadvali bitta joyda (`Record<from, to[]>`), if-else zanjiri emas:
   - `CONFIRMED`: `StockService.reserve(tx, branchId, items)` — siz yozasiz (`Stock.reserved` oshadi, bo'sh qoldiq yetmasa `422`);
   - `CANCELLED`: `reason` majburiy; `CONFIRMED`/`READY` dan bo'lsa `release()`;
   - har o'zgarishda: tegishli vaqt maydoni, `handledById`, audit, `notifyOrderStatus()`.
3. **Topshirish** (`/complete`): `Idempotency-Key`; `ShiftService.requireOpenShift(user, order.branchId)`; bitta tranzaksiyada `release()` → `SalesService.createFromOrder(tx, order, payments, user)` (Muhammadali) → `COMPLETED`, `saleId`.
4. `GET /orders/pending-count` — menyu belgisi uchun, bitta `groupBy`.
5. `GET /api/public/orders/:publicToken` — xaridorga holat.

**Testlar:** unit — hamma ruxsat etilgan va taqiqlangan o'tishlar; band qilish va bo'shatish (`reserved` 0 dan pastga tushmaydi). E2E — vitrinadan buyurtma → tasdiqlash (band) → kassada shu tovarni sotib bo'lmaydi → topshirish → sotuv yaratildi, `reserved` 0, qoldiq kamaydi; boshqa do'konning buyurtmasi `404`.

**Qayerdan boshlash:** holat o'tishlari jadvali va testlari — birinchi. `createFromOrder` hali tayyor bo'lmasa, stub bilan ishlang (21.01 da keladi).

**Qabul mezoni**

- [ ] Buyurtma vitrinadan keladi, xodim tasdiqlaydi, kassada topshiriladi va sotuvga aylanadi
- [ ] Tasdiqlangan buyurtma tovari band qilinadi, bekor qilinganda bo'shaydi
- [ ] Ruxsat etilmagan o'tish `422`, hamma o'tishlarning testi bor
- [ ] Ikki marta "Topshirish" bosilsa, ikkita sotuv yaratilmaydi

## T-71 · Xatolarni tuzatish: katalog, ombor, buyurtma · 31.01

1. QA ro'yxatidagi sizning modullaringizga oid xatolar: avval kritik, keyin yuqori. Qoldiq noto'g'ri chiqadigan har qanday xato — kritik.
2. Har tuzatish — alohida PR (`fix/T-71-...`), avval xatoni qaytaradigan test.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Har tuzatishga test yoki QA'ning qayta tekshiruvi bor
- [ ] Staging'da `Σ StockMovement = Stock.quantity` (QA so'rovi bilan tekshirilgan)

---

## Eslatmalar

- H4 va H5 da 4 ta task bor (T-44, T-45, T-58, T-59). Kechikish xavfi bo'lsa — T-45 ni birinchi qisqartiring va 13.01 da Ilyosga ayting.
- Siz Behruzbekning juftisiz. Tenant va auth kodi 28.12 dan Muhammadali (T-12, T-13) va Jahongirda (T-11) — sxemangiz ularga to'g'ridan-to'g'ri ta'sir qiladi: o'zgarishni o'sha kuni ikkalasiga yozing.
- T-05 ni butun backend kutyapti (30.12). Behruzbek sxema qoralamasini push qilsa — o'shandan davom eting; qilmasa, kutib o'tirmang, noldan boshlang.
- T-20 va T-29 — frontend sahifalari. Boshlashdan oldin Dalerjonning skeletini (T-07) va `frontend/src/` tuzilmasini o'qing; umumiy komponentlar — Niginaxonda (T-22). Savol bo'lsa — Dalerjonga.
