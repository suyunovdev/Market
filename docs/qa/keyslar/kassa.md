# Test keyslari — kassa, smena va sotuv (T-41)

Asos: `docs/api.md` 4.7, `docs/arxitektura.md` 7.5, 7.6, 7.7, 9
Muhit: staging (interfeys + Swagger `/api/docs`) · Sana: 12.01.2027
Ma'lumot: faqat test do'koni (`Baraka Test`), soxta narxlar va pul.
Ustuvorlik: **P0 — kritik** (pul, qoldiq yoki chek noto'g'ri), **P1 — yuqori** (asosiy oqim buziladi), **P2 — o'rta**, **P3 — past**.
Har keys: oldingi holat → qadamlar → kutilgan natija → havola.

**Tayyorgarlik (bir marta):**
- Do'kon sozlamalari: `cashierMaxDiscountPercent = 5`, `allowNegativeStock = false`, `RETURN_DAYS = 30`.
- A filial (Asosiy). Xodimlar: OWNER (`Aziz`), MANAGER (`Dilnoza`), CASHIER (`Sardor`), ikkinchi kassir (`Nodira`).
- Tovarlar (sotuv narxi): `Olma` (PIECE, 5 000), `Shakar` (KG, 12 990), `Tuz` (PIECE, 3 000).
- Qoldiq: `Olma` 25 (tannarx 1 620), `Shakar` 10 kg, `Tuz` 2 dona (T-31 dagi kirimlardan keyin).
- Mijozlar: `Ali` (qarz 0, `debtLimit` 50 000), `Vali` (qarz 45 000, `debtLimit` 50 000), `Olim` (`debtLimit` yo'q, qarz 0).
- Har bo'lim boshida smena holati alohida aytiladi ("Sardor" kassasi).

## 1. Smena ochish va yopish (`/api/shifts`)

### SHF-001 — Smena ochish · P0 · O, M, C
- **Oldin:** `Sardor` da ochiq smena yo'q.
- **Qadam:** Kassa → "Smenani ochish", boshlang'ich naqd `100 000` → tasdiqlash.
- **Kutilgan:** `201 Shift`; `status = OPEN`, `openingCash = 100 000`, `cashierId = Sardor`, `branchId = A`, `openedAt` to'ldi; `GET /api/shifts/current?branchId={A}` shu smenani qaytaradi.

### SHF-002 — Ikkinchi smena ochishga urinish · P1 · C
- **Oldin:** SHF-001: `Sardor` da ochiq smena bor.
- **Qadam:** Yana "Smenani ochish" (`POST /api/shifts/open`).
- **Kutilgan:** `409 SHIFT_ALREADY_OPEN`; yangi smena yaratilmaydi, eski smena va naqd o'zgarmaydi.

### SHF-003 — Smena ochmasdan sotuv · P0 · C
- **Oldin:** `Nodira` da ochiq smena yo'q, `Olma` qoldig'i 25.
- **Qadam:** `Nodira` bilan `POST /api/sales` (`Olma` 1 dona, naqd 5 000).
- **Kutilgan:** `422 SHIFT_REQUIRED`; sotuv yaratilmaydi; `Olma` qoldig'i 25 ligicha qoladi.

### SHF-004 — Smenani farqsiz yopish · P1 · C
- **Oldin:** `Sardor` smenasi ochiq, `openingCash = 100 000`; shu smenada faqat bitta naqd sotuv 5 000 bo'lgan.
- **Qadam:** "Smenani yopish", sanalgan naqd `105 000`.
- **Kutilgan:** `status = CLOSED`, `closedAt` to'ldi; `expectedCash = 100 000 + 5 000 = 105 000`; `difference = 0`.

### SHF-005 — Smenani kam pul bilan yopish (farq) · P0 · C
- **Oldin:** SHF-004 dagi holat: kutilgan naqd 105 000.
- **Qadam:** "Smenani yopish", sanalgan naqd `103 000`, izoh "Kassada 2 000 yo'q".
- **Kutilgan:** smena `CLOSED`; `expectedCash = 105 000`, `difference = −2 000`; `note` saqlanadi; `AuditLog`ga yoziladi; yopilgan smena o'zgarmaydi.

### SHF-006 — Yopilgan smenada sotuv · P0 · C
- **Oldin:** SHF-005: `Sardor` smenasi yopilgan.
- **Qadam:** `POST /api/sales` (`Olma` 1 dona, naqd 5 000) shu smena bilan.
- **Kutilgan:** `422 SHIFT_REQUIRED`; sotuv yaratilmaydi; qoldiq o'zgarmaydi.

### SHF-007 — Boshqa kassir smenasini yopish · P1 · C, M, O
- **Oldin:** `Nodira` smenasi ochiq; `Sardor` (CASHIER) va `Dilnoza` (MANAGER) tizimda.
- **Qadam:** `Sardor` bilan `POST /api/shifts/{Nodira smenasi}/close`; keyin `Dilnoza` bilan xuddi shu so'rov (`closingCash: 100 000`).
- **Kutilgan:** `Sardor` uchun `403 FORBIDDEN` (smena ochiq qoladi); `Dilnoza` uchun `200`, smena yopiladi, `closedBy` = `Dilnoza`, `AuditLog`ga yoziladi.

## 2. Sotuv — skaner, miqdor, qoldiq (`POST /api/sales`)

### SAL-001 — Skaner bilan oddiy naqd sotuv · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 25 dona, `Idempotency-Key` yangi UUID.
- **Qadam:** Kassa → skanerga `Olma` shtrix-kodi → savatga 1 dona tushadi → "Naqd", olingan pul `5 000` → "Tasdiqlash".
- **Kutilgan:** `201 Sale`; `number` = 1 (do'kondagi keyingi chek raqami); qatorda nom `Olma`, narx 5 000, `amount = 5 000`; `subtotal = total = 5 000`; `payments.cash = 5 000`; `shiftId` = `Sardor` smenasi; `Olma` qoldig'i 24; omborda yangi harakat `SALE`, `quantity = −1`, `balanceAfter = 24`.

### SAL-002 — Noma'lum shtrix-kod · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq; `9990000000001` kod bazada yo'q.
- **Qadam:** Kassa → skanerga `9990000000001` → skaner natijasi.
- **Kutilgan:** savatga hech narsa qo'shilmaydi, "Tovar topilmadi" xabari chiqadi; sotuv yaratilmaydi; qoldiq va smena o'zgarmaydi; interfeys qotib qolmaydi (keyingi skanerlash ishlaydi).

### SAL-003 — Sotilmaydigan (o'chirilgan) tovar · P2 · O, M, C
- **Oldin:** `Tuz` tovari arxivlangan (`isActive = false`), qoldig'i 2.
- **Qadam:** Skaner bilan `Tuz` kodini skanerlash; keyin API orqali `POST /api/sales` da shu `productId`.
- **Kutilgan:** interfeysda sotuvga qo'shilmaydi; API sotuvni yaratmaydi (xato javobi); `Tuz` qoldig'i 2 ligicha qoladi.

### SAL-004 — Miqdorni qo'lda kiritish (dona) · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 24 dona.
- **Qadam:** `Olma` ni skanerlash → miqdorni `3` qilish → naqd `15 000` → tasdiqlash. Keyin miqdorga `0` va `−1` kiritib ko'rish.
- **Kutilgan:** 3 dona uchun `201`, `subtotal = 15 000`, qoldiq 21. `0` va `−1` uchun savat o'zgarmaydi yoki `422 INVALID_QUANTITY`; sotuv yaratilmaydi.

### SAL-005 — kg tovar (1,255 kg) · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Shakar` 10 kg, narxi 12 990.
- **Qadam:** `Shakar` ni skanerlash → miqdor `1.255` → naqd to'lov → tasdiqlash.
- **Kutilgan:** `201`; qator `quantity = 1.255`, `unitPrice = 12 990`, `amount = 16 302` (12 990 × 1,255 = 16 302,45 → yarimdan kichik, pastga); `total = 16 302`; qoldiq 8,745 kg; chekda `1,255 kg` ko'rinadi.
- **Havola:** arxitektura 7.3 (qator summasi)

### SAL-006 — Kassir narxni o'zgartira olmaydi · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` katalog narxi 5 000.
- **Qadam:** `POST /api/sales` da `items: [{ productId: Olma, quantity: 1, unitPrice: 1 }]` yuborish; interfeysda esa narxni tahrirlash maydoni bor-yo'qligini ko'rish.
- **Kutilgan:** narx maydoni yo'q (yoki tahrirlanmaydi); API `unitPrice` ni e'tiborsiz qoldiradi — qator narxi **5 000**, `total = 5 000`.
- **Havola:** arxitektura 9 (narx doim bazadan)

### SAL-007 — Qoldiq yetmaydi · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Tuz` 2 dona (faol).
- **Qadam:** `Tuz` ni 3 dona qilib sotishga urinish.
- **Kutilgan:** `422 INSUFFICIENT_STOCK`; `details.items` da `{ productId, name: "Tuz", available: 2, requested: 3 }`; sotuv yaratilmaydi; `Tuz` qoldig'i 2 ligicha qoladi; smena naqdi o'zgarmaydi.

### SAL-008 — Oxirgi 1 dona, ikki parallel sotuv · P1 · O, M, C
- **Oldin:** `Tuz` 1 dona qoldi; ikkita kassa ekrani (yoki `POST /api/sales` ikkita so'rov bir vaqtda), `allowNegativeStock = false`.
- **Qadam:** Ikkala ekranda `Tuz` 1 dona qilib bir vaqtda "Tasdiqlash".
- **Kutilgan:** bittasi `201`, ikkinchisi `422 INSUFFICIENT_STOCK`; bitta sotuv yaratiladi; `Tuz` qoldig'i `0`, manfiy emas.

## 3. To'lovlar va qaytim

### PAY-001 — Naqd to'lov va qaytim · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 24 dona.
- **Qadam:** `Olma` 3 dona (15 000) → "Naqd", olingan pul `20 000` → tasdiqlash.
- **Kutilgan:** `201`; `payments.cash = 15 000`, `cashReceived = 20 000`; chekda "Qaytim 5 000" chiqadi; smena `expectedCash` ga faqat 15 000 qo'shiladi (qaytim kassadan qaytarilgani uchun kutilgan naqd o'zgarmaydi).

### PAY-002 — Olingan pul to'lovdan kam · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq.
- **Qadam:** `Olma` 1 dona (5 000), naqd, olingan pul `3 000` → tasdiqlash.
- **Kutilgan:** sotuv yaratilmaydi, xato xabari (`422`); qaytim manfiy bo'lmaydi; qoldiq va smena o'zgarmaydi.

### PAY-003 — Aralash to'lov (naqd + karta) · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Shakar` 8,745 kg.
- **Qadam:** `Shakar` 1,255 kg (16 302) → karta `10 000`, naqd `6 302`, olingan naqd `10 000` → tasdiqlash.
- **Kutilgan:** `201`; `payments.card = 10 000`, `payments.cash = 6 302`; yig'indi = `total` = 16 302; chekda qaytim `3 698`; smena `expectedCash` ga 6 302 qo'shiladi.

### PAY-004 — To'lovlar yig'indisi jami summaga teng emas · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq.
- **Qadam:** `POST /api/sales`: `Olma` 1 dona (total 5 000), `payments: { cash: 3 000, card: 1 000, transfer: 0, debt: 0 }`.
- **Kutilgan:** `422 PAYMENT_MISMATCH`; sotuv yaratilmaydi; qoldiq o'zgarmaydi; chek chiqmaydi.

## 4. Qarzga sotish

### DBT-001 — Mijoz tanlanmagan qarzga sotish · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 21 dona.
- **Qadam:** `Olma` 1 dona → to'lovda `qarz` 5 000, mijoz tanlanmagan → tasdiqlash (`POST /api/sales`, `customerId` yo'q).
- **Kutilgan:** `422 DEBT_REQUIRES_CUSTOMER`; sotuv yaratilmaydi; qoldiq va qarz o'zgarmaydi.

### DBT-002 — Qarz limitidan oshib ketish · P0 · O, M, C
- **Oldin:** Mijoz `Vali`: hozirgi qarz 45 000, `debtLimit` 50 000. `Sardor` smenasi ochiq.
- **Qadam:** `Vali` ga `Olma` 2 dona (10 000) qarzga sotish.
- **Kutilgan:** `422 DEBT_LIMIT_EXCEEDED` (45 000 + 10 000 = 55 000 > 50 000); sotuv yaratilmaydi; `Vali` qarzi 45 000 ligicha qoladi; qoldiq o'zgarmaydi.

### DBT-003 — Qarz limitiga aynan teng · P1 · O, M, C
- **Oldin:** Mijoz `Ali`: qarz 40 000, `debtLimit` 50 000. `Sardor` smenasi ochiq.
- **Qadam:** `Ali` ga `Olma` 2 dona (10 000) qarzga sotish.
- **Kutilgan:** `201`; `debtAmount = 10 000`, `customerId = Ali`; `Ali` qarzi **50 000** (limitga teng — ruxsat); qoldiq 2 dona kamayadi.

### DBT-004 — Qarzga sotuv cheki va qarz daftari · P1 · O, M, C
- **Oldin:** DBT-003 dan keyin `Ali` qarzi 50 000.
- **Qadam:** `GET /api/customers/{Ali}/ledger`; sotuv chekini ochish.
- **Kutilgan:** daftarda yangi yozuv `+10 000` (qarzga sotuv), qoldiq ustunida 50 000; chekda mijoz ismi va "Qarzga 10 000" ko'rinadi; `payments.cash/card/transfer` = 0.

## 5. Chegirma

### DSC-001 — Kassir chegarasidagi chegirma (5%) · P0 · C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 21 dona. Chegara: 5%.
- **Qadam:** `Olma` 4 dona (20 000) → chegirma `1 000` (5%), sabab "Doimiy mijoz" → naqd → tasdiqlash.
- **Kutilgan:** `201`; `subtotal = 20 000`, `discountAmount = 1 000`, `total = 19 000`; to'lovda 19 000 olinadi; chekda chegirma va sabab ko'rinadi.

### DSC-002 — Kassir chegaradan oshiq chegirma · P0 · C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 21 dona.
- **Qadam:** `Olma` 4 dona (20 000) → chegirma `1 001`, sabab bilan → tasdiqlash.
- **Kutilgan:** `422 DISCOUNT_NOT_ALLOWED` (20 000 ning 5% = 1 000); sotuv yaratilmaydi; qoldiq o'zgarmaydi.

### DSC-003 — Sababsiz chegirma · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq.
- **Qadam:** `Olma` 1 dona (5 000) → chegirma `100`, sabab maydonini bo'sh qoldirish.
- **Kutilgan:** `422 DISCOUNT_NOT_ALLOWED`; interfeys sababsiz tasdiqlashga qo'ymaydi; sotuv yaratilmaydi.

### DSC-004 — Manager katta chegirma · P1 · M
- **Oldin:** `Dilnoza` (MANAGER) smenasi ochiq, `Olma` 21 dona.
- **Qadam:** `Olma` 4 dona (20 000) → chegirma `5 000` (25%), sabab "Aksiya" → tasdiqlash.
- **Kutilgan:** `201`; `discountAmount = 5 000`, `total = 15 000` (MANAGER uchun chegara — butun `subtotal`).

## 6. Ikki marta bosish va internet uzilishi

### IDM-001 — Bir xil `Idempotency-Key` bilan takroriy so'rov · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 21 dona; yangi UUID `K` tayyor.
- **Qadam:** `POST /api/sales` (`K` bilan, `Olma` 1 dona, naqd 5 000) → `201`. Xuddi shu `K` va xuddi shu tana bilan yana yuborish.
- **Kutilgan:** ikkinchi javob `200`, **avvalgi sotuv** qaytadi (bir xil `id` va `number`); bazada bitta sotuv; qoldiq faqat bir marta kamayadi (24 emas, 23); ikkita chek chiqmaydi.

### IDM-002 — Internet uzilganda qayta "Tasdiqlash" · P0 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 20 dona; sotuv ekranida `Olma` 1 dona, naqd 5 000.
- **Qadam:** DevTools → Network → `Offline` → "Tasdiqlash" → xato/xabar → `Online` → **o'sha oynada** yana "Tasdiqlash".
- **Kutilgan:** bitta sotuv, bitta chek, bitta `number`; qoldiq 20 → 19 (bir marta); interfeys "Sotuv saqlandi" deb ko'rsatadi, ikkinchi marta bosilganda yangi chek yaratilmaydi. Izoh: frontend to'lov oynasi uchun bitta UUID saqlaydi va uni qayta yuboradi.

### IDM-003 — `Idempotency-Key` sarlavhasisiz so'rov · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq.
- **Qadam:** Swagger orqali `POST /api/sales` (to'g'ri tana bilan), lekin `Idempotency-Key` sarlavhasisiz.
- **Kutilgan:** xato javobi (kalit majburiy), sotuv yaratilmaydi, qoldiq o'zgarmaydi; xato kodini natija jadvaliga yozib qo'yish.

## 7. Chek va chop etish

### CHK-001 — Sotuv chekining mazmuni · P1 · O, M, C
- **Oldin:** DSC-001 dagi sotuv (chegirma bilan) va PAY-003 dagi aralash to'lov.
- **Qadam:** Sotuvlar tarixida chekni ochish (`GET /api/sales/:id/receipt`) va ekranda ko'rish.
- **Kutilgan:** do'kon nomi, filial, kassir, sana/vaqt, chek raqami; har qator: nom, miqdor, narx, summa; `subtotal`, chegirma (sababi bilan), `total`; to'lovlar (naqd/karta/qarz); `cashReceived` va qaytim (naqd bo'lsa); `Receipt` javobi `saleId` va `number` bilan mos.

### CHK-002 — Chekni 80 mm PDF qilib chop etish · P1 · O, M, C
- **Oldin:** CHK-001 dagi chek.
- **Qadam:** "Chop etish" → brauzer chop etish oynasida PDF saqlash, qog'oz kengligi 80 mm.
- **Kutilgan:** PDF kengligi 80 mm, bitta ustun; matn kesilmaydi, summalar bir-biriga yopishmaydi; uzun nom keyingi qatorga o'tadi; sahifa soni qatorlar soniga mos (10 qatorgacha — 1 sahifa).

### CHK-003 — Chekni 58 mm PDF qilib chop etish · P1 · O, M, C
- **Oldin:** CHK-001 dagi chek (uzun tovar nomi bilan).
- **Qadam:** Xuddi shu chekni 58 mm kenglikda PDF qilish.
- **Kutilgan:** 58 mm kenglikda ham hamma ma'lumot o'qiladi; tovar nomi qatorga o'raladi (kesilmaydi); summalar o'ngga tekislanadi; hech bir qator chetdan chiqmaydi.

### CHK-004 — Qaytarish cheki · P2 · O, M, C
- **Oldin:** SHF-004 dagi sotuvga 1 dona `Olma` qaytarilgan (naqd).
- **Qadam:** `GET /api/sales/:id/returns` → qaytarish id'si → `GET /api/returns/:id/receipt`.
- **Kutilgan:** qaytarish cheki chiqadi; summalar **manfiy**; sotuv raqami va sabab ko'rinadi; asl sotuv cheki o'zgarmaydi.

## 8. Sotuvlar tarixi, klaviatura va ajratish

### HIS-001 — Sotuvlar ro'yxati · P1 · O, M, C
- **Oldin:** Bo'limlardagi sotuvlar bajarilgan (turli kassirlar).
- **Qadam:** Sotuvlar → ro'yxat (`GET /api/sales?branchId={A}`).
- **Kutilgan:** yangisi birinchi; har qatorda raqam, sana, kassir, summa, to'lov turi, holat; yuqorida `totals: { count, total }` ro'yxatdagi sotuvlar yig'indisiga teng; `SaleShort` da qatorlar yo'q (ular bitta sotuvda ko'rinadi).

### HIS-002 — Sotuvlar filtri · P2 · O, M
- **Oldin:** HIS-001 dagi ma'lumot.
- **Qadam:** `number`, `cashierId={Nodira}`, `from`/`to` (bugun), `shiftId` filtrlari bilan so'rov.
- **Kutilgan:** har filtr faqat mos sotuvlarni qaytaradi; `totals` filtr natijasiga mos; sana filtri tanlangan kunni o'z ichiga oladi, keyingi kunni emas.

### HIS-003 — Kassir faqat o'z smenalarini ko'radi · P0 · C
- **Oldin:** `Nodira` smenasida sotuv bor; `Sardor` (CASHIER) tizimda.
- **Qadam:** `Sardor` bilan `GET /api/sales?branchId={A}`; keyin `Nodira` sotuvining id'si bilan `GET /api/sales/{id}` va `/receipt`.
- **Kutilgan:** ro'yxatda faqat `Sardor` o'z smenalarining sotuvlari; boshqa kassir sotuvi so'rovi rad etiladi (xato javobi; kodini natija jadvaliga yozish), sotuv ma'lumoti ko'rinmaydi. MANAGER/OWNER esa hammasini ko'radi.

### KEY-001 — Sotuvni faqat klaviatura bilan qilish · P1 · O, M, C
- **Oldin:** `Sardor` smenasi ochiq, `Olma` 21 dona, sichqoncha ishlatilmaydi.
- **Qadam:** Skanerlash (yoki qidiruv maydoniga kod + `Enter`) → miqdorni kiritish → `Tab` bilan to'lov maydoniga → naqd summa → `Enter` bilan tasdiqlash.
- **Kutilgan:** sotuv `201` bo'ladi, sichqonchani bir marta ham bosmasdan; fokus tartibi mantiqiy (savat → to'lov → tasdiqlash); qoldiq kamayadi.

### KEY-002 — `Esc` va fokusning yo'qolmasligi · P2 · O, M, C
- **Oldin:** Kassa ekrani ochiq, savatga 1 dona `Olma` qo'shilgan.
- **Qadam:** `Esc` ni bosish (modal ochiq va yopiq holatda); saqlashdan keyin yangi skanerlash.
- **Kutilgan:** `Esc` modalni yopadi, lekin tasdiqlangan sotuvni bekor qilmaydi; tasdiqdan keyin fokus yana skaner/qidiruv maydonida bo'ladi va keyingi tovar darhol qo'shiladi.

### TEN-001 — Boshqa do'kon sotuvi · P0 · O, M, C
- **Oldin:** Boshqa do'konning sotuv id'si ma'lum (masalan, `1`).
- **Qadam:** O'z do'koningiz tokeni bilan `GET /api/sales/1`, `GET /api/sales/1/receipt`, `POST /api/sales/1/returns`.
- **Kutilgan:** `404 NOT_FOUND`; boshqa do'konning sotuvi, cheki va qoldig'i o'zgarmaydi.
- **Havola:** arxitektura 10.1 (tenant)
