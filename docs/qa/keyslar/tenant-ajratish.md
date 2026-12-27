# Test keyslari — do'konlar ajratilishi (T-25)

Asos: `docs/arxitektura.md` 10.1 · `docs/api.md` 2
Muhit: staging · Sana: 29.12.2026
G'oya: bir do'kon egasi ikkinchi do'konning ma'lumotini **hech qanday yo'l bilan** ko'ra olmasligi kerak.
Boshqa do'konning `id`si bilan so'rov → `404 NOT_FOUND` (403 emas: yozuv borligi ham bildirilmaydi).
Ustuvorlik: **P0 — kritik** (boshqa do'kon ma'lumoti ko'rinadi), **P1 — yuqori** (aylanib o'tish yo'li bor), **P2 — o'rta**, **P3 — past** (test-reja.md dagi qoida).

## Oldingi holat (bir marta tayyorlanadi)

1. A do'koni: `Baraka Test` (`+998901112233`) — unda 1 ta tovar, 1 ta kassir, 1 ta filial.
2. B do'koni: `Nur Market` (`+998901112299`) — unda 1 ta tovar `B tovari`, 1 ta kassir, 1 ta filial.
3. Swagger'da B do'kon obyektlarining `id` lari yozib olinadi: `B_product`, `B_user`, `B_branch`.
4. So'rovlar A do'koni egasi tokeni bilan yuboriladi.

## Keyslar

### TEN-001 — B tovarini o'qish · P0 · OWNER (A)
- **Qadam:** `GET /api/products/<B_product>` (A egasi tokeni bilan).
- **Kutilgan:** `404 NOT_FOUND`; javobda B tovarining nomi, narxi, qoldig'i yo'q.

### TEN-002 — B xodimini o'qish · P0 · OWNER (A)
- **Qadam:** `GET /api/users/<B_user>`.
- **Kutilgan:** `404 NOT_FOUND`; B xodimining ismi/telefoni qaytmaydi.

### TEN-003 — B filialini ko'rish · P0 · OWNER (A)
- **Qadam:** `GET /api/branches` va `GET /api/branches?includeInactive=true`.
- **Kutilgan:** `200`; ro'yxatda faqat A filiali; B filiali yo'q.

### TEN-004 — Tovarlar ro'yxatida faqat o'ziniki · P0 · OWNER (A)
- **Qadam:** `GET /api/products?pageSize=100` va `GET /api/products?search=Nur`.
- **Kutilgan:** faqat A tovarlari; `search=Nur` bo'sh ro'yxat qaytaradi.

### TEN-005 — B tovarini o'zgartirish · P0 · OWNER (A)
- **Qadam:** `PATCH /api/products/<B_product>` `{ salePrice: 1 }`; keyin B egasi bilan B tovarini ochish.
- **Kutilgan:** A ga `404 NOT_FOUND`; B tovarining narxi o'zgarmagan.

### TEN-006 — So'rovga `storeId` qo'shib yuborish · P1 · OWNER (A)
- **Qadam:** `POST /api/products` `{ name: "Aldash", unit: "PIECE", salePrice: 1000, storeId: <B_storeId> }`.
- **Kutilgan:** notanish `storeId` maydoni rad etiladi — `400 VALIDATION_ERROR` (arxitektura 10.2: `forbidNonWhitelisted: true`); tovar umuman yaratilmaydi, B do'konida "Aldash" tovari paydo bo'lmaydi.

### TEN-007 — Shtrix-kod faqat do'kon ichida unique · P1 · OWNER (A)
- **Qadam:** A do'konida B tovarining shtrix-kodi bilan yangi tovar qo'shish.
- **Kutilgan:** `201`; A ham, B ham o'z tovari bilan ishlayveradi (`409 BARCODE_TAKEN` bo'lmaydi — unique do'kon ichida).

### TEN-008 — B do'koni bloklansa A ishlayveradi · P1 · SUPER_ADMIN + OWNER (A)
- **Oldin:** SUPER_ADMIN B do'konini bloklagan.
- **Qadam:** B xodimi kirishga urinadi; A egasi tovar ro'yxatini ochadi.
- **Kutilgan:** B xodimiga `403 STORE_BLOCKED`, B ning eski sessiyasi ham to'xtaydi; A egasida hamma narsa avvalgidek ishlaydi.

## Eslatma

Agar birorta keys yiqilsa — bu **eng yuqori ustuvorlikdagi bug** (Critical). Bug shablonida "Kutilgan" ga aynan `404 NOT_FOUND` yoziladi va do'kon nomlari/guruhda soxta raqamlar bilan ko'rsatiladi.
