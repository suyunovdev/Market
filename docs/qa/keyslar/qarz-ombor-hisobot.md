# Test keyslari — qarz, qaytarish, inventarizatsiya va hisobot (T-56)

Asos: `docs/api.md` 4.5–4.11, `docs/arxitektura.md` 7.4, 7.7, 7.8, 7.13
Muhit: staging (interfeys + Swagger `/api/docs`) · Sana: 19.01.2027
Ma'lumot: faqat test do'koni (`Baraka Test`), soxta narxlar va pul.
Ustuvorlik: **P0 — kritik** (pul, qoldiq yoki hisobot raqami noto'g'ri), **P1 — yuqori** (asosiy oqim buziladi), **P2 — o'rta**, **P3 — past**.
Har keys: oldingi holat → qadamlar → kutilgan natija → havola.

**Tayyorgarlik (bir marta):**
- Do'kon sozlamalari: `cashierMaxDiscountPercent = 5`, `allowNegativeStock = false`, `RETURN_DAYS = 30`.
- A filial (Asosiy). Xodimlar: OWNER (`Aziz`), MANAGER (`Dilnoza`), CASHIER (`Sardor`), omborchi (`Husan`).
- Tovarlar: `Olma` (PIECE, 5 000, tannarx 1 620), `Shakar` (KG, 12 990, tannarx 9 000), `Tuz` (PIECE, 3 000, tannarx 2 000).
- Qoldiq: `Olma` 25, `Shakar` 10, `Tuz` 2.
- Mijozlar: `Ali` (qarz 0, `debtLimit` 50 000), `Vali` (qarz 45 000, `debtLimit` 50 000).
- `Sardor` smenasi ochiq (boshlang'ich naqd 100 000).
- Hisobotlarni tekshirishdan oldin sanani (`from`, `to`) va `branchId = A` ni yozib qo'yish kerak.

## 1. Mijoz qarzi va qarz to'lovi (`/api/customers`)

### DBT-101 — Qarz to'lovi naqd · P0 · O, M, C
- **Oldin:** `Vali` qarzi 45 000; `Sardor` smenasi ochiq.
- **Qadam:** Mijoz `Vali` → "Qarz to'lovi", summa `20 000`, usul `CASH`, `Idempotency-Key` UUID bilan yuborish.
- **Kutilgan:** `201 CustomerPayment`; `Vali.debt` = 25 000; `GET /api/customers/Vali/ledger` oxirida `PAYMENT`, `amount = −20000`, `balanceAfter = 25000`; smena `customerPayments.cash` 20 000 ga oshdi.

### DBT-102 — Qarz to'lovi karta bilan · P1 · O, M, C
- **Oldin:** `Vali` qarzi 25 000.
- **Qadam:** Qarz to'lovi `10 000`, usul `CARD`, smena yopiq bo'lsa ham.
- **Kutilgan:** `201`; qarz 15 000; smena talab qilinmaydi (`SHIFT_REQUIRED` chiqmaydi), `customerPayments.cash` o'zgarmaydi.

### DBT-103 — Qarzdan katta to'lov · P1 · O, M, C
- **Oldin:** `Vali` qarzi 15 000.
- **Qadam:** Qarz to'lovi `20 000` yuborish.
- **Kutilgan:** `422 PAYMENT_EXCEEDS_DEBT`; qarz 15 000 bo'lib qoladi, yangi to'lov yaratilmaydi.

### DBT-104 — Naqd to'lov smenasiz · P1 · C
- **Oldin:** `Sardor` smenasi yopilgan.
- **Qadam:** `Vali` qarziga `CASH` `5 000` yuborish.
- **Kutilgan:** `422 SHIFT_REQUIRED`; qarz o'zgarmaydi.

### DBT-105 — Qarz to'lovida idempotentlik · P1 · O, M, C
- **Oldin:** `Vali` qarzi 15 000.
- **Qadam:** Bir xil `Idempotency-Key` bilan `5 000` to'lovni ikki marta yuborish (internet uzilishini taqlid qilish).
- **Kutilgan:** Birinchi javob `201`, ikkinchisi avvalgi to'lovni qaytaradi; qarz faqat bir marta 5 000 ga kamayadi (10 000), `ledger`da bitta `PAYMENT`.

### DBT-106 — `Idempotency-Key` sarlavhasisiz to'lov · P2 · C
- **Qadam:** `POST /api/customers/:id/payments` sarlavhasiz yuborish.
- **Kutilgan:** `400 VALIDATION_ERROR`; to'lov yaratilmaydi.

### DBT-107 — Qarz limitini kassir o'zgartira olmaydi · P1 · C
- **Oldin:** `Vali` `debtLimit = 50 000`, `Sardor` CASHIER.
- **Qadam:** `PATCH /api/customers/:id` `{ debtLimit: 500000 }` kassir tokeni bilan.
- **Kutilgan:** `403 FORBIDDEN`; limit 50 000 bo'lib qoladi. MANAGER bilan xuddi shu so'rov `200`.

### DBT-108 — Qarz daftari tartibi · P1 · O, M, C
- **Oldin:** `Ali` uchun aralash tarix: 1) qarzga sotuv 30 000, 2) 5 000 qaytarish (`refundMethod = DEBT`), 3) 10 000 to'lov.
- **Qadam:** `GET /api/customers/:id/ledger`.
- **Kutilgan:** 3 qator vaqt bo'yicha; `amount`: `+30000`, `−5000`, `−10000`; `balanceAfter`: 30 000 → 25 000 → 15 000; `Ali.debt = 15 000`.

### DBT-109 — Mijozlar ro'yxatida qarz yig'indisi · P2 · O, M, C
- **Qadam:** `GET /api/customers?hasDebt=true`.
- **Kutilgan:** Faqat qarzi > 0 mijozlar; `totals.debt` barcha mijozlar qarzi yig'indisiga teng; ro'yxatdagi `debt` ustuni `GET /api/customers/:id` bilan bir xil.

### DBT-110 — Bir xil telefon bilan mijoz qo'shish · P2 · O, M, C
- **Qadam:** `POST /api/customers` `Vali`ning telefoni bilan (bo'sh joysiz yoki `+998` siz yozib).
- **Kutilgan:** `409 CONFLICT`; telefon `+998XXXXXXXXX` ko'rinishiga keltirilib solishtiriladi.

## 2. Qaytarish (`/api/sales/:id/returns`)

### RTN-101 — To'liq qaytarish naqd · P0 · O, M, C
- **Oldin:** `Sardor` joriy smenasida sotuv: `Olma` 4 × 5 000 = 20 000, naqd to'langan, chegirma yo'q; `Olma` qoldig'i 21.
- **Qadam:** Sotuvni ochib "Qaytarish": barcha 4 dona, `refundMethod = CASH`, sabab "Mijoz xohlamadi".
- **Kutilgan:** `201 SaleReturn`, `amount = 20 000`; `SaleItem.returnedQty = 4`; `Sale.returnedAmount = 20 000`; `Olma` qoldig'i 25 ga qaytdi, `StockMovement` `RETURN` +4, `unitCost = 1 620`; smena `returns.cash` 20 000.

### RTN-102 — Qismiy qaytarish, chegirma ulushi bilan · P0 · O, M, C
- **Oldin:** Sotuv: `Shakar` 2 kg × 12 990 = 25 980, `Olma` 2 × 5 000 = 10 000; `subtotal = 35 980`, chegirma 3 598 (10%, MANAGER), `total = 32 382`, `deliveryFee = 0`.
- **Qadam:** Faqat `Shakar`dan 1 kg qaytarish, `CARD`.
- **Kutilgan:** `amount = 25 980 × 1 / 2 × 32 382 / 35 980 = 11 691.00…` → pastga yaxlitlab **11 691**; qoldiq `Shakar` +1; `Sale.returnedAmount = 11 691`.

### RTN-103 — Sotilgandan ko'p qaytarish · P1 · O, M, C
- **Oldin:** RTN-102: `Shakar`dan 1 kg allaqachon qaytarilgan (2 kg sotilgan).
- **Qadam:** Yana 2 kg qaytarishga urinish.
- **Kutilgan:** `422 RETURN_EXCEEDS_SOLD`; qoldiq va `returnedQty` o'zgarmaydi.

### RTN-104 — 30 kundan oshgan sotuv · P1 · O, M
- **Oldin:** Sotuv sanasi 31 kun oldin (test bazasida sana orqaga surilgan).
- **Qadam:** MANAGER sifatida qaytarish yuborish.
- **Kutilgan:** `422 RETURN_PERIOD_EXPIRED`; qaytarish yaratilmaydi.

### RTN-105 — Kassir boshqa smenadagi sotuvni qaytaradi · P1 · C
- **Oldin:** Sotuv kechagi (yopilgan) smenada, `RETURN_DAYS` ichida.
- **Qadam:** `Sardor` (CASHIER) shu sotuvni qaytarmoqchi.
- **Kutilgan:** `422 RETURN_PERIOD_EXPIRED` (kassir faqat joriy ochiq smenasidagi sotuvlarni qaytaradi); MANAGER esa xuddi shu sotuvni qaytara oladi.

### RTN-106 — Qarzdagi sotuvni qaytarish (`DEBT`) · P0 · O, M, C
- **Oldin:** `Ali`ga qarzga sotuv 30 000; `Ali.debt = 30 000`.
- **Qadam:** 10 000 lik qismini qaytarish, `refundMethod = DEBT`.
- **Kutilgan:** `201`; `Ali.debt = 20 000`; `ledger`da yangi `RETURN` qatori `amount = −10000`, `balanceAfter = 20000`; kassadan pul chiqmaydi (smena `returns.cash` o'zgarmaydi).

### RTN-107 — Qarzi yetmagan mijozga `DEBT` qaytarish · P1 · C
- **Oldin:** `Ali` qarzi 20 000, qaytariladigan summa 30 000.
- **Qadam:** `refundMethod = DEBT` bilan 30 000 qaytarish.
- **Kutilgan:** `422` (qarz yetarli emas); boshqa usul tanlash kerak; qarz va qoldiq o'zgarmaydi.

### RTN-108 — Sababsiz qaytarish · P2 · O, M, C
- **Qadam:** `reason` bo'sh yoki probel bilan yuborish.
- **Kutilgan:** `400 VALIDATION_ERROR`; qaytarish yaratilmaydi.

### RTN-109 — Naqd qaytarish smenasiz · P1 · O, M
- **Oldin:** A filialda ochiq smena yo'q; sotuv muddati (`RETURN_DAYS`) ichida.
- **Qadam:** MANAGER `refundMethod = CASH` bilan qaytarish yuboradi.
- **Kutilgan:** `422 SHIFT_REQUIRED`; qaytarish yaratilmaydi, qoldiq o'zgarmaydi.

### RTN-110 — Qaytarishni ikki marta yuborish · P1 · O, M, C
- **Qadam:** Bir xil `Idempotency-Key` bilan RTN-101 so'rovini qayta yuborish.
- **Kutilgan:** Ikkinchi javob avvalgi `SaleReturn`ni qaytaradi; qoldiq va `returnedQty` ikki marta oshmaydi.

## 3. Inventarizatsiya (`/api/inventories`)

### INV-101 — Inventarizatsiya qoralamasini yaratish · P1 · O, M, S
- **Oldin:** A filialda 3 ta faol tovar bor (`Olma`, `Shakar`, `Tuz`).
- **Qadam:** `Husan` (omborchi) `POST /api/inventories` `{ branchId: A }`.
- **Kutilgan:** `201 Inventory`, `status = DRAFT`, 3 qator bor, `countedQty = null`, `expectedQty = null`; `GET /api/inventories/:id` `currentQty` ni ko'rsatadi.

### INV-102 — Toifa bo'yicha sanash · P2 · O, M, S
- **Qadam:** `POST /api/inventories` `{ branchId: A, categoryId: <non toifasi> }`.
- **Kutilgan:** Faqat shu toifadagi faol tovarlar qatori qo'shiladi; boshqa toifadagi tovarlar yo'q.

### INV-103 — Sanashni qisman saqlash · P1 · O, M, S
- **Oldin:** INV-101 (`DRAFT`, 3 qator).
- **Qadam:** `PATCH /api/inventories/:id/items` faqat `Olma` uchun `countedQty = 24`.
- **Kutilgan:** `200`; `Olma` `countedQty = 24`, qolgan ikki qator `null` bo'lib qoladi; hujjat `DRAFT` holatida.

### INV-104 — Sanalmagan qator bilan yakunlash · P1 · O, M
- **Oldin:** INV-103: `Shakar` va `Tuz` sanalmagan.
- **Qadam:** `POST /api/inventories/:id/complete` (MANAGER).
- **Kutilgan:** `422 INVENTORY_NOT_COUNTED`; hujjat `DRAFT`, qoldiqlar o'zgarmaydi.

### INV-105 — Sanash paytida sotuv bo'lsa · P1 · O, M
- **Oldin:** INV-101 da `Olma` sanaldi: `countedQty = 24`. Keyin `Sardor` 1 dona `Olma` sotdi (qoldiq 25 → 24).
- **Qadam:** Qolgan qatorlarni sanab, `complete` qilish.
- **Kutilgan:** `expectedQty` = **yakunlash paytidagi** qoldiq (24), `difference = 24 − 24 = 0`; `Olma` uchun `ADJUSTMENT` harakati yaratilmaydi.

### INV-106 — Kamchilikni yakunlash (`ADJUSTMENT`) · P0 · O, M
- **Oldin:** `DRAFT` hujjat: `Olma` `countedQty = 22`, yakunlashda qoldiq 24.
- **Qadam:** MANAGER `complete` qiladi.
- **Kutilgan:** `200`, `status = POSTED`, `postedAt`/`postedById` to'ldi; `difference = −2`; `Olma` qoldig'i 22; `StockMovement` `ADJUSTMENT` `−2`; tannarx o'zgarmaydi.

### INV-107 — Ortiqcha tovarni yakunlash · P1 · O, M
- **Oldin:** `DRAFT` hujjat: `Tuz` `countedQty = 4`, qoldiq 2.
- **Kutilgan:** `difference = +2`; `Tuz` qoldig'i 4; `StockMovement` `ADJUSTMENT` `+2`.

### INV-108 — Yakunlangan hujjatni tahrirlash · P2 · O, M, S
- **Oldin:** INV-106 `POSTED`.
- **Qadam:** `PATCH /api/inventories/:id/items` yoki `complete` ni qayta yuborish.
- **Kutilgan:** `422 DOCUMENT_NOT_DRAFT` (yoki `INVALID_STATUS_TRANSITION`); qoldiq o'zgarmaydi.

### INV-109 — Inventarizatsiyani bekor qilish · P2 · O, M
- **Oldin:** `DRAFT` hujjat.
- **Qadam:** `POST /api/inventories/:id/cancel`.
- **Kutilgan:** `200`, `status = CANCELLED`; qoldiq o'zgarmaydi, keyin `complete` — `422 DOCUMENT_NOT_DRAFT`.

### INV-110 — Rollar chegarasi · P1 · O, M, S, C
- **Qadam:** (a) `Husan` (S) `complete` qilmoqchi; (b) `Sardor` (C) `POST /api/inventories`.
- **Kutilgan:** (a) `403 FORBIDDEN` (yakunlash faqat OWNER, MANAGER); (b) `403 FORBIDDEN` (kassir inventarizatsiyaga kira olmaydi).

## 4. Hisobotlar (`/api/reports`, `/api/dashboard`)

### RPT-101 — Kunlik xulosa (`summary`) · P0 · O, M
- **Oldin:** Bir kunda: 2 sotuv (`total` 50 000 va 20 000, ikkinchisidan 15 000 qaytarilgan), qarz to'lovi 10 000, xarajat 5 000.
- **Qadam:** `GET /api/reports/summary?date=<kun>&branchId=A`.
- **Kutilgan:** `salesCount = 2`; `revenue = 70 000`; `returns = 15 000`; `net = 55 000`; `avgCheck = 70 000 / 2 = 35 000`; `byMethod` yig'indisi `revenue`ga teng; `customerPayments = 10 000`; `expenses = 5 000`; MANAGER uchun `grossProfit = null`.

### RPT-102 — Savdosiz kunlar ham chiqadi (`sales-daily`) · P1 · O, M
- **Qadam:** `GET /api/reports/sales-daily?from=01.01&to=05.01&branchId=A`, 3-yanvarda savdo yo'q.
- **Kutilgan:** 5 qator, har kunga bittasi; 3-yanvar qatori nollar bilan (`salesCount = 0, revenue = 0, net = 0`); har qatorda `net = revenue − returns`.

### RPT-103 — Top tovarlar (`top-products`) · P1 · O, M
- **Qadam:** `GET /api/reports/top-products?from=&to=&limit=2&sort=quantity`.
- **Kutilgan:** 2 tovar, miqdor bo'yicha kamayish tartibida; `quantity` qaytarilgan miqdorni hisobga oladi; MANAGER javobida `profit` `null`, OWNER'da son.

### RPT-104 — Foyda hisoboti faqat OWNER · P1 · O, M
- **Qadam:** `GET /api/reports/profit?from=&to=` MANAGER, keyin OWNER tokeni bilan.
- **Kutilgan:** MANAGER — `403 FORBIDDEN`; OWNER — `200`, `grossProfit = revenue − costOfGoods`, `netProfit = grossProfit − expenses`, `byDay` yig'indisi jamiga teng.

### RPT-105 — Kam qolgan tovarlar (`low-stock`) · P1 · O, M
- **Oldin:** `Tuz` `minStock = 3`, qoldiq 2.
- **Qadam:** `GET /api/reports/low-stock?branchId=A`.
- **Kutilgan:** `Tuz` ro'yxatda (`quantity ≤ minStock`); qoldig'i `minStock`dan katta tovarlar yo'q.

### RPT-106 — Ombor qiymati faqat OWNER · P1 · O, M
- **Qadam:** `GET /api/reports/stock-value?branchId=A` MANAGER, keyin OWNER bilan.
- **Kutilgan:** MANAGER — `403 FORBIDDEN`; OWNER — `totalCost = Σ(qoldiq × tannarx)`, `totalRetail = Σ(qoldiq × sotuv narxi)`; `byCategory` yig'indisi `totalCost`ga teng.

### RPT-107 — Qarzdorlar hisoboti · P1 · O, M
- **Qadam:** `GET /api/reports/debtors`.
- **Kutilgan:** Qarzi kattasi birinchi; `debt` har bir mijozning `GET /api/customers/:id` dagi `debt`iga teng; qarzi 0 mijozlar yo'q.

### RPT-108 — Excel formatida yuklab olish · P2 · O, M
- **Qadam:** `GET /api/reports/sales-daily?from=&to=&format=xlsx`.
- **Kutilgan:** `200`, fayl `.xlsx` sifatida yuklanadi, ochilganda raqamlar JSON javobi bilan bir xil; buzuq fayl emas.

### RPT-109 — Davr chegarasi · P2 · O, M
- **Qadam:** `from` va `to` orasida 367 kun; keyin `from > to`.
- **Kutilgan:** Ikkalasida `400 VALIDATION_ERROR`; server yiqilmaydi.

### RPT-110 — Hisobotlar kassirga yopiq · P1 · C
- **Qadam:** `Sardor` tokeni bilan `GET /api/reports/summary` va `GET /api/dashboard`.
- **Kutilgan:** `403 FORBIDDEN`.

### RPT-111 — Dashboard raqamlari summary bilan mos · P1 · O, M
- **Qadam:** `GET /api/dashboard?branchId=A` va shu kunning `summary`si.
- **Kutilgan:** `today` bloki `summary` bilan bir xil; `lowStockCount` `low-stock` ro'yxati uzunligiga teng; `customersDebt` qarzdorlar yig'indisiga teng; `openShifts`da `Sardor` ko'rinadi.

### RPT-112 — Kun chegarasi Toshkent vaqti bilan · P1 · O, M
- **Oldin:** Sotuv 2027-01-10 23:50 (Toshkent) da qilingan (= 18:50 UTC).
- **Qadam:** `GET /api/reports/summary?date=2027-01-10`.
- **Kutilgan:** Sotuv 10-yanvar hisobotida bor, 11-yanvarda yo'q (kun chegarasi UTC emas, Toshkent vaqti bilan).
