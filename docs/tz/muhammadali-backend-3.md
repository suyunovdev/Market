# TZ: Muhammadali — Backend-3

| | |
| --- | --- |
| **Rol** | Backend: kassa — smena, sotuv, chek, qaytarish; umumiy pul va miqdor utilitlari |
| **Modullar** | `shifts/`, `sales/`, `common/money.ts`, `common/quantity.ts`, `common/counters.ts`, `@IdempotencyKey` |
| **Review juftligi** | Jahongir |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 4, 6, 7.3–7.7, 10.1-bo'limlar; [api.md](../api.md) — 1, 2, 4.7 |

Siz do'konning "kassasi"siz: har bir chek, har bir so'm. Bu yerda xato — do'kon egasining puli. Shuning uchun har qoidaning **testi majburiy**, va bitta sotuv hech qachon ikki marta yozilmasligi kerak (internet uzilib, kassir qayta bossa ham).

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-06 | Pul, miqdor va raqamlash utilitlari | — | 23.12 | Butun backend |
| T-15 | Smena API | 26.12 | 30.12 | Niginaxon (T-30), Jahongir (T-35, T-47), Husanjon (T-59) |
| T-33 | Sotuv API | 28.12 | 09.01 | Niginaxon (T-37) |
| T-34 | Chek va sotuvlar ro'yxati API | 08.01 | 12.01 | Niginaxon (T-38) |
| T-46 | Qaytarish API | 14.01 | 17.01 | Niginaxon (T-52) |
| T-60 | Buyurtmani sotuvga aylantirish va smena hisoboti | 21.01 | 24.01 | Husanjon (T-59), Niginaxon (T-64) |
| T-72 | Xatolarni tuzatish: smena, sotuv, qaytarish | — | 31.01 | Pilot |

---

## T-06 · Pul, miqdor va raqamlash utilitlari · 23.12

**Maqsad:** hamma modul pul va miqdorni bir xil hisoblasin. Qoidalar — `arxitektura.md` 7.1, 7.3.

1. `common/money.ts`:
   - `lineAmount(unitPrice: number, quantity: Decimal | number): number` — `Decimal` bilan ko'paytirib, butun songa yaxlitlash (yarim — yuqoriga);
   - `percentOf(amount, percent)` — pastga yaxlitlash;
   - `sum(numbers)`.
2. `common/quantity.ts`:
   - `assertQuantity(unit, qty)` → `422 INVALID_QUANTITY` (`PIECE` — butun; boshqalar — 3 xonagacha kasr; `0 < qty ≤ 99 999`);
   - `toNumber(decimal)` va `toDecimal(number)` — Prisma `Decimal` ↔ API'dagi son.
3. `common/counters.ts`: `nextNumber(tx, storeId, key)` — bitta SQL (`INSERT ... ON CONFLICT ... DO UPDATE ... RETURNING`), tranzaksiya ichida.
4. `@IdempotencyKey()` — parametr dekoratori: `Idempotency-Key` sarlavhasini o'qiydi, UUID ekanini tekshiradi, yo'q bo'lsa `400 VALIDATION_ERROR`.
5. `ErrorCode` ro'yxatiga (`common/errors.ts`) `api.md` 2-bo'limdagi yangi kodlarni qo'shing.

**Testlar** (unit, majburiy):

| Funksiya | Kirish | Kutilgan |
| --- | --- | --- |
| `lineAmount` | 12 990 × 1,255 | 16 302 |
| `lineAmount` | 3 333 × 0,5 | 1 667 |
| `lineAmount` | 1 000 × 3 | 3 000 |
| `percentOf` | 99 999, 5% | 4 999 |
| `assertQuantity` | PIECE, 1.5 | `422` |
| `assertQuantity` | KG, 0.0005 | `422` |
| `assertQuantity` | KG, 1.255 | OK |
| `nextNumber` | 50 ta parallel chaqiruv | 1..50, takrorsiz |

**Qayerdan boshlash:** bu task backendda birinchi tayyor bo'ladigan narsa — 22.12 gacha PR oching, jamoa kutyapti. AI'dan avval testlarni yozdiring, keyin funksiyalarni.

**Qabul mezoni**

- [ ] Funksiyalar `common/` da, hammasining unit testi bor
- [ ] `Float` ko'paytirish ishlatilmagan (`Decimal`)
- [ ] Raqamlash parallel chaqiruvda takrorlanmaydi (test)

## T-15 · Smena API · 30.12 (kontrakt 26.12)

**Maqsad:** kassir smenani ochadi va yopadi, naqd pul solishtiriladi. Qoidalar — `arxitektura.md` 7.5, endpoint'lar — `api.md` 4.7 (smena).

1. **Ochish:** `branchId` — `BranchAccessService.assertBranch`; `openingCash ≥ 0`; ochiq smena bor → `409 SHIFT_ALREADY_OPEN` (bazada ham — partial unique index, uning xatosini ham `409` ga aylantiring).
2. **Yopish:** `closingCash ≥ 0`; `expectedCash` — 7.5 formulasi (hamma qatnashuvchi jadvallardan o'qib); `difference`. CASHIER — faqat o'zinikini; OWNER va MANAGER — boshqaning ochiq smenasini ham (audit: kim yopdi).
3. **Interfeys (26.12):** `ShiftService.getOpenShift(userId, branchId)` va `requireOpenShift(user, branchId)` → `Shift` yoki `422 SHIFT_REQUIRED`. Sotuv, qarz to'lovi, xarajat, buyurtma shuni chaqiradi.
4. `GET /shifts/current`, `GET /shifts` (CASHIER — faqat o'ziniki).
5. Audit: ochish, yopish (farq bilan).

**Testlar:** unit — `expectedCash` jadval bilan: boshlang'ich 100 000 + naqd sotuv 250 000 − naqd qaytarish 20 000 + naqd qarz to'lovi 50 000 − naqd xarajat 30 000 − yetkazib beruvchiga naqd 40 000 = 310 000. Bekor qilingan xarajat hisobga kirmaydi. E2E — ikkinchi smena `409`; kassir boshqa kassirning smenasini yopa olmaydi.

**Qayerdan boshlash:** `expectedCash` hisobini alohida funksiya qiling (`calculateExpectedCash(shiftId, tx)`) — T-60 dagi smena hisoboti ham shuni ishlatadi.

**Qabul mezoni**

- [ ] Smena ochiladi va yopiladi; kassirda bir vaqtda bitta ochiq smena
- [ ] Kutilgan naqd va farq to'g'ri (test)
- [ ] Ochiq smenasiz sotuv va boshqa naqd amallar `422 SHIFT_REQUIRED`

## T-33 · Sotuv API · 09.01 (kontrakt 28.12)

**Maqsad:** kassadagi sotuv — tez, to'g'ri va hech qachon dublikatsiz. Qoidalar — `arxitektura.md` 7.6, oqim — 8.2, endpoint — `POST /api/sales`.

1. **Kontrakt (28.12):** DTO + Swagger + soxta javob. Niginaxon shu kuni kassa ekranini shunga ulaydi.
2. **Bitta tranzaksiyada** (7.6 dagi tartib):
   - `requireOpenShift(user, branchId)`;
   - `CatalogService.getForSale()` (Husanjon) — nofaol tovar → `422`; har qator `assertQuantity`; bitta tovar ikki qatorda kelsa — birlashtiriladi;
   - narx va tannarx **katalogdan** (frontend narx yubormaydi);
   - `amount = lineAmount(...)`, `subtotal`;
   - chegirma: CASHIER `≤ percentOf(subtotal, store.cashierMaxDiscountPercent)`, MANAGER/OWNER `≤ subtotal`, `discountReason` majburiy → aks holda `422 DISCOUNT_NOT_ALLOWED`;
   - `total`; to'lovlar yig'indisi `= total` → aks holda `422 PAYMENT_MISMATCH`; `cashReceived ≥ cash`;
   - `debt > 0`: `customerId` majburiy (`422 DEBT_REQUIRES_CUSTOMER`) → `CustomersService.assertCanTakeDebt(tx, customerId, debt)` (Jahongir);
   - `nextNumber(tx, storeId, 'SALE')` → `Sale` → `SaleItem`'lar (`createMany`, nested create emas) → `StockService.applyMany(tx, SALE, −qty)` (Husanjon) → audit.
3. **Idempotentlik:** `@IdempotencyKey()` → `clientRequestId`. Tranzaksiyadan **oldin** shu kalit bilan sotuv bor-yo'qligini tekshiring → bor bo'lsa `200` va o'sha sotuv. Ikki so'rov bir vaqtda kelsa, ikkinchisi unique xatoga uriladi → uni ham "avvalgisini qaytar"ga aylantiring.
4. Javob — to'liq `Sale` (chek uchun hamma narsa).

**Testlar:**

| Holat | Kutilgan |
| --- | --- |
| 2 qator, naqd = total | `201`, qoldiq kamaydi |
| Naqd 50 000 + karta 23 500 = 73 500 | `201` |
| To'lovlar 73 000, total 73 500 | `422 PAYMENT_MISMATCH` |
| Qarzga, mijozsiz | `422 DEBT_REQUIRES_CUSTOMER` |
| Qarz limiti 100 000, hozirgi qarz 90 000, yangi 20 000 | `422 DEBT_LIMIT_EXCEEDED` |
| Kassir, subtotal 100 000, chegirma 6 000 (5%) | `422 DISCOUNT_NOT_ALLOWED` |
| Menejer, xuddi shu chegirma | `201` |
| Tovar qoldig'i 1, miqdor 2 | `422 INSUFFICIENT_STOCK`, hech narsa yozilmaydi |

E2E: bir xil `Idempotency-Key` bilan ikki so'rov (ketma-ket va `Promise.all`) → bitta sotuv; oxirgi 1 dona tovarga ikki kassir bir vaqtda → bittasi `201`, bittasi `422`; ochiq smenasiz → `422 SHIFT_REQUIRED`.

**Qayerdan boshlash:** F-2 dagi `payments/` moduli (`Idempotency-Key`, `FOR UPDATE`, parallel test `payments.integration.mjs`) — aynan shu muammolarni yechgan namuna. Avval mijozsiz va chegirmasiz oddiy naqd sotuvni oxirigacha yozing, keyin qoidalarni bittalab qo'shing.

**Qabul mezoni**

- [ ] Sotuv bitta tranzaksiyada: chek, qatorlar, qoldiq — yo hammasi, yo hech narsa
- [ ] Narx faqat katalogdan, to'lovlar total'ga teng
- [ ] Chegirma va qarz chegaralari ishlaydi
- [ ] Ikki marta bosish dublikat sotuv yaratmaydi (test)
- [ ] Jadvaldagi hamma holat testda

## T-34 · Chek va sotuvlar ro'yxati API · 12.01 (kontrakt 08.01)

**Maqsad:** chek chop etish va sotuvlar tarixi. Endpoint'lar — `api.md` 4.7 (sotuvlar, chek).

1. `GET /sales` — filtrlar; CASHIER — faqat o'z smenalari; `totals: { count, total }`; `returnedAmount` — bitta qo'shimcha so'rov bilan (N+1 emas).
2. `GET /sales/:id` — qatorlar va `returnedQty` bilan.
3. `GET /sales/:id/receipt` → `Receipt`: do'kon nomi, telefoni, manzili; filial; `receiptNo` (`№ 000128` — 6 xona); qatorlar; to'lovlar ro'yxati (nol bo'lmaganlari); `change = cashReceived − cash`; qarzga bo'lsa — mijozning **umumiy** qarzi (`getDebt`); `footer`, `width` — do'kon sozlamasidan.
4. Tenant va rollar e2e jadvaliga qo'shing.

**Qabul mezoni**

- [ ] Chekda do'kon, kassir, tovarlar, to'lovlar, qaytim va (qarzga bo'lsa) umumiy qarz bor
- [ ] Kassir faqat o'z smenalaridagi sotuvlarni ko'radi
- [ ] Boshqa do'konning chekini ochib bo'lmaydi (`404`)

## T-46 · Qaytarish API · 17.01 (kontrakt 14.01)

**Maqsad:** xaridor tovarni qaytaradi. Qoidalar — `arxitektura.md` 7.7, endpoint'lar — `api.md` 4.7 (qaytarish).

1. `@IdempotencyKey()`; `reason` majburiy (3–200 belgi).
2. Ruxsat: CASHIER — sotuv uning **joriy ochiq smenasida** bo'lsa; OWNER/MANAGER — sotuvdan `RETURN_DAYS` kun ichida → aks holda `422 RETURN_PERIOD_EXPIRED`.
3. Har qator: `quantity ≤ sotilgan − returnedQty` (`422 RETURN_EXCEEDS_SOLD`), `assertQuantity`.
4. Summa — 7.7 formulasi (chegirma ulushi bilan), `costAmount = lineAmount(sotuvdagi costPrice, qty)`.
5. `refundMethod`: `CASH` → `requireOpenShift` va `shiftId`; `DEBT` → sotuvda mijoz bor va `getDebt(customer) ≥ summa`, aks holda `422`.
6. Bitta tranzaksiyada: `SaleReturn` + qatorlar → `SaleItem.returnedQty` oshadi (`FOR UPDATE` bilan — ikki parallel qaytarish chegarani buzmasligi uchun) → `StockService.applyMany(RETURN, +qty, unitCost = sotuvdagi tannarx)` → `nextNumber('RETURN')` → audit `REFUND`.
7. `GET /returns/:id/receipt` — qaytarish cheki.

**Testlar:**

| Holat | Kutilgan |
| --- | --- |
| Sotuv 3 dona × 10 000, chegirmasiz; qaytarish 1 | 10 000 |
| Subtotal 100 000, chegirma 10 000; qator 40 000 ning yarmi qaytdi | `floor(20 000 × 90 000 / 100 000)` = 18 000 |
| Avval 2 qaytgan, sotilgan 3, yana 2 | `422 RETURN_EXCEEDS_SOLD` |
| Kassir, kechagi smenadagi sotuv | `422 RETURN_PERIOD_EXPIRED` |
| `DEBT`, mijoz qarzi 5 000, qaytarish 10 000 | `422` |

E2E: ikki parallel qaytarish oxirgi donaga → bittasi o'tadi.

**Qabul mezoni**

- [ ] Qaytarilgan tovar qoldiqqa qaytadi, pul to'g'ri usulda qaytadi
- [ ] Sotilgandan ko'p yoki muddati o'tgan qaytarish rad etiladi
- [ ] Chegirmali chekda qaytarish summasi to'lagandan oshmaydi
- [ ] Jadvaldagi hamma holat testda

## T-60 · Buyurtmani sotuvga aylantirish va smena hisoboti · 24.01 (kontrakt 21.01)

**Maqsad:** onlayn buyurtma topshirilganda odatdagi sotuvga aylanadi; kassir smena hisobotini ko'radi.

1. **`SalesService.createFromOrder(tx, order, payments, user)`** (interfeys, 21.01) — Husanjon T-59 da chaqiradi:
   - `requireOpenShift(user, order.branchId)`;
   - narxlar **buyurtmadagi** (`OrderItem.unitPrice`), katalogdagi emas; tannarx — hozirgi katalogdan;
   - `deliveryFee` buyurtmadan; `total = subtotal + deliveryFee`; to'lovlar `= total`, qarz yo'q;
   - `source = ONLINE`, `orderId`, `customerId`; qoldiq — odatdagidek `applyMany(SALE)` (band qilishni Husanjon bundan oldin bo'shatadi).
2. **`GET /shifts/:id/report`** → `ShiftReport` (`api.md` 3): usullar bo'yicha sotuv, qaytarish, qarz to'lovlari, naqd xarajatlar, kutilgan naqd. `calculateExpectedCash` qayta ishlatiladi.

**Testlar:** `createFromOrder` — narx buyurtmadagidek qoladi (katalogda narx o'zgargan bo'lsa ham); yetkazib berish summasi chekda; smena hisobotidagi `expectedCash` = yopishdagi `expectedCash`.

**Qabul mezoni**

- [ ] Topshirilgan buyurtma sotuvlar ro'yxatida `ONLINE` bo'lib chiqadi, qoldiq kamaygan
- [ ] Smena hisoboti yopishdagi hisob bilan bir xil

## T-72 · Xatolarni tuzatish: smena, sotuv, qaytarish · 31.01

1. QA ro'yxatidagi kassa xatolari: avval kritik, keyin yuqori. Pul noto'g'ri hisoblanadigan har qanday xato — kritik.
2. Har tuzatish — alohida PR (`fix/T-72-...`), avval xatoni qaytaradigan test.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Har tuzatishga test yoki QA'ning qayta tekshiruvi bor

---

## Eslatmalar

- Siz Jahongirning juftisiz: mijozlar qarzi va smena bir-biriga bog'liq — uning `getDebt` va qarz to'lovi kodini tushunib turing.
- Niginaxon kassa ekranini sizning API'ngizga quradi. Har kontrakt o'zgarishini **o'sha kuni** unga yozing.
- H3 (T-33 + T-34) eng og'ir haftangiz. T-33 ni Yangi yil haftasida boshlang — 09.01 gacha vaqt kam.
