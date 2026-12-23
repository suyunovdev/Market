# Test keyslari — ombor va kirim (T-31)

Asos: `docs/api.md` 4.6, `docs/arxitektura.md` 7.3, 7.4, 9
Muhit: staging (interfeys + Swagger `/api/docs`) · Sana: 06.01.2027
Ma'lumot: faqat test do'koni (`Baraka Test`), soxta narxlar.
Ustuvorlik: **P0 — kritik** (qoldiq yoki tannarx noto'g'ri), **P1 — yuqori** (asosiy oqim buziladi), **P2 — o'rta**, **P3 — past**.
Har keys: oldingi holat → qadamlar → kutilgan natija → havola.

**Tayyorgarlik (bir marta):**
- Do'konda A filial (Asosiy) va B filial bor, B filialda STOREKEEPER xodimi (`Sardor`) bor.
- Tovarlar: `Olma` (PIECE, sotuv 5 000, minStock 5), `Shakar` (KG, sotuv 12 990, minStock 2), `Tuz` (PIECE, minStock yo'q).
- Barcha qoldiq 0 dan boshlanadi (har bo'lim boshida aytiladi).

## 1. Kirim yaratish va o'tkazish (`POST /api/receipts`, `/post`)

### RCP-001 — Birinchi kirim: qoldiq va tannarx · P0 · O, M, S
- **Oldin:** `Olma` qoldig'i 0, `costPrice` bo'sh.
- **Qadam:** Ombor → Kirim → yangi: `Olma` 10 dona, kirim narxi 1 000 → saqlash → "O'tkazish".
- **Kutilgan:** `201`, keyin `200`; status `DRAFT` → `POSTED`; `number` = 1; `total` = 10 000; `postedAt`, `postedBy` to'ldi; `Olma` qoldig'i 10, `costPrice` = 1 000; harakat `RECEIPT`, `quantity` 10, `balanceAfter` 10, `unitCost` 1 000.

### RCP-002 — Ikkinchi kirim: o'rtacha tannarx (asosiy hisob) · P0 · O, M, S
- **Oldin:** RCP-001 dan keyin: 10 dona × 1 000.
- **Qadam:** yangi kirim: `Olma` 10 dona × 2 000 → O'tkazish.
- **Kutilgan:** qoldiq 20; yangi tannarx = (10 × 1 000 + 10 × 2 000) / 20 = **1 500**; `value` = 20 × 1 500 = 30 000; harakat `RECEIPT`, `balanceAfter` 20, `unitCost` 1 500 (yoki 2 000 — harakatdagi narx, `StockRow.costPrice` esa 1 500). Qo'lda tekshirilgan.

### RCP-003 — Uchinchi kirim, boshqa miqdor · P0 · O, M, S
- **Oldin:** 20 dona, tannarx 1 500.
- **Qadam:** kirim: `Olma` 5 dona × 2 100 → O'tkazish.
- **Kutilgan:** qoldiq 25; tannarx = (20 × 1 500 + 5 × 2 100) / 25 = 40 500 / 25 = **1 620**; `value` = 40 500.

### RCP-004 — Qoralama qoldiqni o'zgartirmaydi · P0 · O, M, S
- **Oldin:** `Tuz` qoldig'i 0, tannarxi bo'sh.
- **Qadam:** `Tuz` 7 dona × 800 qilib kirimni **saqlash** (O'tkazishni bosmaslik).
- **Kutilgan:** `201`, status `DRAFT`; Ombor ro'yxatida `Tuz` qoldig'i **0**; harakatlar tarixida `RECEIPT` yozuvi **yo'q**; `costPrice` bo'sh.

### RCP-005 — Qoralamani tahrirlash · P1 · O, M, S
- **Oldin:** RCP-004 dagi qoralama ochiq (`Tuz` 7 × 800).
- **Qadam:** qatorni 10 dona × 900 ga o'zgartirib saqlash.
- **Kutilgan:** `200`; qatorlar to'liq almashtirildi (eski 7 × 800 qatori qolmaydi); `total` = 9 000; status `DRAFT`; qoldiq hali 0.

### RCP-006 — Qoralamani bekor qilish · P1 · O, M, S
- **Oldin:** RCP-005 dagi qoralama.
- **Qadam:** "Bekor qilish" (`POST /api/receipts/:id/cancel`).
- **Kutilgan:** `200`, status `CANCELLED`; qoldiq 0; harakat yo'q; ro'yxatda `CANCELLED` belgisi bilan ko'rinadi.

### RCP-007 — O'tkazilgan kirimni tahrirlashga urinish · P0 · O, M, S
- **Oldin:** RCP-002 dagi `POSTED` kirim.
- **Qadam:** Swagger: `PUT /api/receipts/{RCP-002 id}` bilan 10 dona × 2 000 ni 10 dona × 9 000 ga o'zgartirish.
- **Kutilgan:** `422 DOCUMENT_NOT_DRAFT`; qatorlar, `total`, qoldiq (20) va tannarx (1 500) **o'zgarmaydi**; interfeysda tahrirlash tugmasi ko'rinmaydi.

### RCP-008 — O'tkazilgan kirimni bekor qilishga urinish · P1 · O, M, S
- **Oldin:** RCP-002 dagi `POSTED` kirim.
- **Qadam:** `POST /api/receipts/{id}/cancel`.
- **Kutilgan:** `422 DOCUMENT_NOT_DRAFT`; status `POSTED` qolaveradi; qoldiq 20.

### RCP-009 — Ikki marta "O'tkazish" · P0 · O, M, S
- **Oldin:** RCP-004 dagi qoralama (10 × 900).
- **Qadam:** "O'tkazish" tugmasini tez ikki marta bosish (yoki `post`ni ikki marta yuborish).
- **Kutilgan:** birinchi `200 POSTED`, ikkinchi `422 DOCUMENT_NOT_DRAFT`; qoldiq **10** (20 emas); `RECEIPT` harakati bitta; `Olma`/`Tuz` ikkilanmaydi.

### RCP-010 — Bo'sh yoki xato qatorlar · P1 · O, M, S
- **Oldin:** Ombor → yangi kirim.
- **Qadam:** 1) `items: []` bilan yuborish; 2) mavjud bo'lmagan `productId: 999999` bilan yuborish.
- **Kutilgan:** 1) `422 VALIDATION_ERROR`; 2) `404 NOT_FOUND`; kirim yaratilmaydi.

### RCP-011 — Kirim narxi 0 yoki manfiy · P1 · O, M, S
- **Oldin:** yangi kirim, `Olma`.
- **Qadam:** `unitCost: 0`, keyin `-500` bilan yuborish.
- **Kutilgan:** `422 VALIDATION_ERROR` (yoki `INVALID_QUANTITY` — javobdagi kodni yozib qo'ying); kirim yaratilmaydi; qoldiq o'zgarmaydi.

### RCP-012 — Kirimdagi miqdor 0, manfiy yoki juda katta · P1 · O, M, S
- **Oldin:** yangi kirim, `Olma` (PIECE).
- **Qadam:** `quantity`: `0`, `-3`, `100000` bilan navbatma-navbat yuborish.
- **Kutilgan:** har uchalasida `422 INVALID_QUANTITY`; kirim yaratilmaydi.

## 2. Kg tovar va miqdor qoidasi (7.3)

### RCP-013 — 1,255 kg tovar · P0 · O, M, S
- **Oldin:** `Shakar` (KG) qoldig'i 0.
- **Qadam:** kirim: `Shakar` 1,255 kg × 12 990 → O'tkazish.
- **Kutilgan:** `quantity` = 1.255; qator `amount` = round(1,255 × 12 990) = **16 302** (16 302,45 dan pastga); `total` 16 302; qoldiq 1.255; tannarx 12 990.

### RCP-014 — Kg tovarga 3 xonadan ortiq kasr · P1 · O, M, S
- **Oldin:** `Shakar` (KG).
- **Qadam:** kirimga `quantity: 1.2555` yozib yuborish.
- **Kutilgan:** `422 INVALID_QUANTITY`; miqdor o'zgarmaydi (yumaloqlanmaydi).

### RCP-015 — Donaga kasr miqdor · P1 · O, M, S
- **Oldin:** `Olma` (PIECE).
- **Qadam:** kirimga `quantity: 1.5` yozib yuborish.
- **Kutilgan:** `422 INVALID_QUANTITY`; `PIECE` faqat butun son.

### RCP-016 — Kg tovarning o'rtacha tannarxi · P0 · O, M, S
- **Oldin:** `Shakar` qoldig'i 0.
- **Qadam:** 1) kirim 2,5 kg × 1 000 → O'tkazish; 2) kirim 1,5 kg × 2 000 → O'tkazish.
- **Kutilgan:** 1-kirimdan keyin tannarx 1 000, qoldiq 2.5; 2-kirimdan keyin qoldiq 4, tannarx = (2,5 × 1 000 + 1,5 × 2 000) / 4 = 5 500 / 4 = **1 375**.

## 3. Qoldiq, kam qolgan va harakatlar tarixi

### STK-001 — Kam qolgan belgisi · P1 · O, M, S, C
- **Oldin:** `Olma` (minStock 5) qoldig'i 3 ta (kirimdan keyin sotuv bilan shunday qilib qo'yiladi).
- **Qadam:** Ombor ro'yxatini ochish; keyin `lowStock=true` filtrini yoqish.
- **Kutilgan:** `StockRow.isLow = true`, `minStock = 5`; filtrda faqat shu qator ko'rinadi; qoldig'i 5 dan katta tovarlar filtrda yo'q.

### STK-002 — Qoldiq minStock ga teng bo'lsa · P1 · O, M, S, C
- **Oldin:** `Olma` qoldig'i aynan 5 (minStock 5).
- **Qadam:** Ombor ro'yxatini ko'rish; `lowStock=true`.
- **Kutilgan:** `isLow = true` (qoida: `quantity ≤ minStock`), filtrda ko'rinadi.

### STK-003 — minStock yo'q tovar · P2 · O, M, S, C
- **Oldin:** `Tuz` (minStock bo'sh) qoldig'i 10.
- **Qadam:** `lowStock=true` filtrini yoqish.
- **Kutilgan:** `isLow = false`, `minStock = null`; filtrda ko'rinmaydi; ro'yxatda "kam qoldi" belgisi yo'q.

### MOV-001 — Harakatlar tarixi · P1 · O, M, S
- **Oldin:** RCP-001, RCP-002, RCP-003 bajarilgan (`Olma`).
- **Qadam:** Ombor → `Olma` → Harakatlar tarixi (`GET /api/stock/movements?productId=...`).
- **Kutilgan:** 3 ta `RECEIPT` yozuvi, **yangisi birinchi**; `balanceAfter` ketma-ket 10 → 20 → 25; har birida `unitCost`, `refType` = `RECEIPT`, `refNumber` = kirim raqami, `user` = o'sha foydalanuvchi, `createdAt` bor.

### MOV-002 — Harakat turi bo'yicha filtr · P2 · O, M, S
- **Oldin:** MOV-001 dagi ma'lumot.
- **Qadam:** `type=RECEIPT` va `type=SALE` bilan so'rov; sana oralig'i (`from`/`to`) bilan ham.
- **Kutilgan:** `RECEIPT` da 3 yozuv; `SALE` da 0 (sotuv bo'lmasa); sana filtri faqat shu kunni qaytaradi.

### MOV-003 — Sotuvdan keyin qoldiq va tarix · P0 · O, M, S
- **Oldin:** `Olma` qoldig'i 25, tannarx 1 620.
- **Qadam:** kassada 1 dona `Olma` sotish (5 000 ga) → Ombor → tarix.
- **Kutilgan:** qoldiq 24; yangi yozuv `SALE`, `quantity` −1, `balanceAfter` 24; **tannarx 1 620 qolaveradi** (7.4: sotuv tannarxni o'zgartirmaydi).

### STK-004 — `branchId` bo'yicha ajratish · P0 · O, M, S
- **Oldin:** A filialda `Olma` 24 dona, B filialda 0.
- **Qadam:** `GET /api/stock?branchId={B}`; keyin B filialda `Olma` kirimi o'tkazish.
- **Kutilgan:** B uchun avval qoldiq 0 (A ning 24 tasi ko'rinmaydi); kirimdan keyin B da o'z qoldig'i; A ning qoldig'i o'zgarmaydi; `Stock` qatori filial + tovar bo'yicha alohida.

## 4. Rollar va ruxsatlar (9)

### RCP-017 — Kassir kirim ko'rmaydi va yarata olmaydi · P1 · C
- **Oldin:** CASHIER (`Sardor`) tizimda.
- **Qadam:** Kirim bo'limi; `GET /api/receipts`, `POST /api/receipts`, `POST /api/receipts/1/post` so'rovlari.
- **Kutilgan:** menyuda Kirim yo'q; barcha so'rovlar `403 FORBIDDEN`; qoldiq o'zgarmaydi.

### STK-005 — Kassir tannarxni ko'rmaydi · P0 · C
- **Oldin:** CASHIER tizimda, `Olma` `costPrice` = 1 620.
- **Qadam:** `GET /api/stock?branchId={A}`, `GET /api/products?branchId={A}` (CASHIER bilan).
- **Kutilgan:** `StockRow.costPrice = null`, `value = null`, `totals.value` javobda yo'q (yoki null); `Product.costPrice = null`; Ombor jadvalida tannarx va qiymat ustuni ko'rinmaydi; `GET /api/stock/movements` → `403 FORBIDDEN`.

### RCP-018 — Stoker boshqa filialga kirim qo'sha olmaydi · P1 · S
- **Oldin:** STOREKEEPER `Sardor` faqat B filialga biriktirilgan.
- **Qadam:** `POST /api/receipts` da `branchId: {A}`, keyin `GET /api/receipts?branchId={A}`.
- **Kutilgan:** `403 BRANCH_FORBIDDEN`; A filialda hujjat yaratilmaydi; ro'yxat so'rovi ham `403`; B filial bilan ishlash mumkin.

### RCP-019 — Turli do'kon hujjati · P0 · O, M, S
- **Oldin:** boshqa do'konning kirim id'si ma'lum (masalan, `1`).
- **Qadam:** o'z do'koningiz tokeni bilan `GET /api/receipts/1`, `POST /api/receipts/1/post`.
- **Kutilgan:** `404 NOT_FOUND`; boshqa do'konning qoldig'i o'zgarmaydi; kirim ma'lumoti ko'rinmaydi.
- **Havola:** arxitektura 7.1 (tenant)

### RCP-020 — Filiallar ro'yxati va kirim filtri · P2 · O, M
- **Oldin:** A va B filialda kirimlar bor.
- **Qadam:** `GET /api/receipts?status=POSTED`; `GET /api/receipts?status=DRAFT`; `branchId={B}`.
- **Kutilgan:** `POSTED` faqat o'tkazilganlar, `DRAFT` faqat qoralamalar; `branchId` filtri to'g'ri; ro'yxatda `items` bo'sh massiv (qatorlar bitta hujjat olinganda ko'rinadi).
