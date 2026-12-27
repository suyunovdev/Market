# Test keyslari — rollar, xodim, filial, toifa va tovar (T-25)

Asos: `docs/api.md` 4.3–4.5 · `docs/arxitektura.md` 7.2, 7.3, 9
Muhit: staging · Sana: 29.12.2026
Oldin: REG-001 dagi `Baraka Test` do'koni va egasi tayyor.
Ustuvorlik (test-reja.md dagi kabi):
- **P0 — kritik**: pul yoki qoldiq noto'g'ri, boshqa do'kon ma'lumoti ko'rinadi, sotib bo'lmaydi;
- **P1 — yuqori**: asosiy oqim ishlamaydi, aylanib o'tish yo'li bor;
- **P2 — o'rta**: noqulay yoki chiroysiz, lekin ishlaydi;
- **P3 — past**: matn, kichik ko'rinish.

## 1. Rollar va menyu

### ROLE-001 — OWNER menyusi · P0 · OWNER
- **Oldin:** ega tizimda.
- **Qadam:** chap menyuni ko'rish, har bo'limni bir marta ochish.
- **Kutilgan:** Sozlamalar, Filiallar, Xodimlar, Tovar va toifa, Ombor, Kassa, Sotuvlar, Hisobotlar ko'rinadi; har biri xatosiz ochiladi.

### ROLE-002 — MANAGER menyusi · P0 · MANAGER
- **Oldin:** ega manager yaratgan va manager parolini almashtirgan.
- **Qadam:** manager bilan kirib menyuni ko'rish; "Xodimlar" va "Sozlamalar" bo'limini ochish.
- **Kutilgan:** "Xodimlar" bor, lekin faqat CASHIER va STOREKEEPER yaratish mumkin; "Sozlamalar" ochiladi, lekin saqlash tugmasi yo'q (o'zgartirib bo'lmaydi); "Foyda" va "Tovar qoldig'i qiymati" hisobotda ko'rinmaydi.

### ROLE-003 — CASHIER menyusi · P0 · CASHIER
- **Oldin:** kassir yaratilgan, paroli almashtirilgan; do'konda 1 tovar bor.
- **Qadam:** kassir bilan kirib menyuni ko'rish; tovar ro'yxatini ochish.
- **Kutilgan:** Kassa, Sotuvlar, Mijozlar, Onlayn buyurtmalar bor; Xodimlar, Filiallar, Sozlamalar, Hisobotlar yo'q; `GET /api/stock` javobida `costPrice` = `null`.

### ROLE-004 — STOREKEEPER menyusi · P1 · STOREKEEPER
- **Oldin:** omborchi yaratilgan, paroli almashtirilgan.
- **Qadam:** omborchi bilan kirib menyuni ko'rish.
- **Kutilgan:** Ombor, Kirim, Hisobdan chiqarish, Tovar bor; Kassa va smena yo'q; Xodimlar va Filiallar yo'q.

### ROLE-005 — Kassir xodimlar bo'limiga to'g'ridan-to'g'ri kirsa · P0 · CASHIER
- **Oldin:** kassir tizimda.
- **Qadam:** manzil satriga xodimlar sahifasining manzilini yozib ochish.
- **Kutilgan:** sahifa ochilmaydi — "Ruxsat yo'q" xabari yoki bosh sahifaga qaytariladi; API'da `403 FORBIDDEN`; oq ekran yoki 500 chiqmaydi.

### ROLE-006 — Kassir boshqa filial bilan so'rov · P1 · CASHIER
- **Oldin:** do'konda 2 filial bor: A (kassirning filiali) va B.
- **Qadam:** Swagger yoki manzil orqali `GET /api/stock?branchId=<B id>` yuborish.
- **Kutilgan:** `403 BRANCH_FORBIDDEN`; B filiali qoldig'i ko'rinmaydi.

### ROLE-007 — Manager OWNER yaratishga urinishi · P1 · MANAGER
- **Oldin:** manager tizimda.
- **Qadam:** `POST /api/users` `{ role: "OWNER", ... }` yuborish.
- **Kutilgan:** `403 FORBIDDEN`; yangi foydalanuvchi yaratilmaydi.

## 2. Xodimlar

### USR-001 — Ega kassir yaratadi · P0 · OWNER
- **Oldin:** ega tizimda, STANDARD tarifda 8 xodim limitidan joy bor.
- **Qadam:** "Xodimlar" → "Qo'shish" → Ism `Kassir Test`, Telefon `+998901112240`, Parol `Vaqtincha1`, Rol `CASHIER`, Filial `Asosiy filial` → saqlash.
- **Kutilgan:** `201`; ro'yxatda yangi xodim; kassir birinchi kirishda parolni almashtirishga majbur bo'ladi (PWD-001).

### USR-002 — Band telefon bilan xodim · P1 · OWNER
- **Oldin:** `+998901112240` allaqachon xodim.
- **Qadam:** o'sha raqam bilan yana xodim qo'shishga urinish.
- **Kutilgan:** `409 PHONE_TAKEN`; ro'yxatda takroriy xodim yo'q.

### USR-003 — Bloklash darhol kuchga kiradi · P0 · OWNER
- **Oldin:** kassir bir brauzerda tizimga kirgan.
- **Qadam:** ega kassirni bloklaydi (`POST /api/users/:id/block`); kassir brauzerida sahifani yangilaydi va qayta kirishga urinadi.
- **Kutilgan:** kassirning keyingi so'rovi `403 USER_BLOCKED` (sessiya yopilgan, brauzer kirish sahifasiga qaytariladi); qayta kirishga urinish ham `403 USER_BLOCKED`.
- **Havola:** api.md 4.3 (`/api/users/:id/block`), arxitektura 10.2

### USR-004 — Parolni tiklash · P1 · OWNER
- **Oldin:** bloklangan yoki parolni unutgan xodim bor.
- **Qadam:** ega `POST /api/users/:id/reset-password` `{ newPassword: "Tiklangan1" }`; xodim eski va yangi parol bilan kirishga urinadi.
- **Kutilgan:** `204`; eski parol `401 INVALID_CREDENTIALS`; yangi parol bilan kirgach yana parolni almashtirish talab qilinadi.

### USR-005 — Bloklangan xodimni ochish · P2 · OWNER
- **Oldin:** USR-003 dagi bloklangan kassir.
- **Qadam:** ega "Blokdan chiqarish" bosadi; kassir kiradi. (Tarif limiti to'lgan bo'lsa — alohida tekshiriladi.)
- **Kutilgan:** `200`; kassir yana kira oladi. Tarif limiti to'lgan bo'lsa: `422 PLAN_LIMIT_REACHED`, xodim bloklangan holicha qoladi.

### USR-006 — Tarif limiti · P2 · OWNER
- **Oldin:** STANDARD tarifda 8 ta faol xodim (ega bilan) bor.
- **Qadam:** 9-xodimni qo'shishga urinish.
- **Kutilgan:** `422 PLAN_LIMIT_REACHED`, `details` da `resource`, `limit`, `plan`; mavjud xodimlar ishlayveradi.

## 3. Filiallar

### BR-001 — Ikkinchi filial · P1 · OWNER
- **Oldin:** STANDARD tarif, 1 filial bor.
- **Qadam:** "Filiallar" → "Qo'shish" → nom `Chilonzor`, manzil ixtiyoriy → saqlash.
- **Kutilgan:** `201`; ro'yxatda 2 filial; kassir yaratishda filial tanlash ro'yxatida ikkisi ham chiqadi.

### BR-002 — Uchinchi filial (limit) · P1 · OWNER
- **Oldin:** BR-001 dan keyin 2 filial.
- **Qadam:** yana filial qo'shishga urinish.
- **Kutilgan:** `422 PLAN_LIMIT_REACHED`; ro'yxatda 2 filial qoladi.

### BR-003 — Oxirgi faol filialni o'chirish · P2 · OWNER
- **Oldin:** faqat 1 faol filial (ikkinchisi nofaol).
- **Qadam:** `PATCH /api/branches/:id` `{ isActive: false }` yuborish.
- **Kutilgan:** `422 LAST_BRANCH`; filial faol qoladi.

### BR-004 — Kassir faqat o'z filialini ko'radi · P1 · CASHIER
- **Oldin:** 2 filial, kassir `Chilonzor` filialiga biriktirilgan.
- **Qadam:** kassir bilan kirib `GET /api/branches` javobini ko'rish.
- **Kutilgan:** ro'yxatda faqat `Chilonzor`; boshqa filial yo'q, xato chiqmaydi.

## 4. Toifa va tovar

### CAT-001 — Toifa qo'shish · P1 · OWNER
- **Oldin:** ega tizimda.
- **Qadam:** "Toifalar" → "Qo'shish" → `Ichimliklar`, tartib `1` → saqlash.
- **Kutilgan:** `201`; ro'yxatda `sortOrder` bo'yicha joylashadi; bugungi ro'yxat yangilanadi.

### CAT-002 — Tovar qo'shish · P0 · OWNER
- **Oldin:** `Ichimliklar` toifasi bor.
- **Qadam:** "Tovarlar" → "Qo'shish" → Nom `Coca-Cola 1,5 l`, Birlik `dona`, Narx `12000`, Toifa `Ichimliklar`, Shtrix-kod `4780000000015` → saqlash.
- **Kutilgan:** `201`; tovar ro'yxatda; `GET /api/products?search=cola` uni topadi; qoldiq 0.

### CAT-003 — Shtrix-kod takrori · P1 · OWNER
- **Oldin:** CAT-002 tovari bor.
- **Qadam:** yana tovar qo'shish, xuddi shu shtrix-kod `4780000000015` bilan.
- **Kutilgan:** `409 BARCODE_TAKEN`; yangi tovar yaratilmaydi; maydon yonida xabar chiqadi.

### CAT-004 — Kassir tovar qo'sha olmaydi · P1 · CASHIER
- **Oldin:** kassir tizimda.
- **Qadam:** tovarlar bo'limida "Qo'shish" tug'ishini tekshirish; bo'lmasa `POST /api/products` yuborish.
- **Kutilgan:** tugma yo'q yoki o'chiq; API `403 FORBIDDEN`; tovar yaratilmaydi.

### CAT-005 — Omborchi tovar qo'shadi · P2 · STOREKEEPER
- **Oldin:** omborchi tizimda.
- **Qadam:** omborchi bilan yangi tovar qo'shish.
- **Kutilgan:** `201`; tovar ro'yxatda; omborchida "Xodimlar" tugmasi baribir yo'q.

### CAT-006 — Narx o'zgarsa audit yoziladi · P1 · OWNER
- **Oldin:** CAT-002 tovari narxi `12000`.
- **Qadam:** tovar narxini `13500` ga o'zgartirib saqlash.
- **Kutilgan:** `200`; ro'yxatda yangi narx; `AuditLog`da `PRICE_CHANGE` yozuvi (eski `12000`, yangi `13500`); eski chek summasi o'zgarmaydi.
