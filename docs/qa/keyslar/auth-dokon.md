# Test keyslari — ro'yxatdan o'tish, kirish va parol (T-25)

Asos: `docs/api.md` 2, 4.1 · `docs/arxitektura.md` 7.1, 10.2
Muhit: staging (interfeys + Swagger `/api/docs`) · Sana: 29.12.2026
Ma'lumot: faqat soxta raqamlar va parollar (`+99890...`, `Parol1234`).
Ustuvorlik (test-reja.md dagi kabi):
- **P0 — kritik**: pul yoki qoldiq noto'g'ri, boshqa do'kon ma'lumoti ko'rinadi, sotib bo'lmaydi;
- **P1 — yuqori**: asosiy oqim ishlamaydi, aylanib o'tish yo'li bor;
- **P2 — o'rta**: noqulay yoki chiroysiz, lekin ishlaydi;
- **P3 — past**: matn, kichik ko'rinish.
Har keys: oldingi holat → qadamlar → kutilgan natija → havola.

## 1. Ro'yxatdan o'tish (`POST /api/auth/register`)

### REG-001 — To'g'ri ro'yxatdan o'tish · P0 · Public
- **Oldin:** `+998901112233` bazada yo'q, brauzerda sessiya yo'q.
- **Qadam:** "Ro'yxatdan o'tish" sahifasi → Do'kon: `Baraka Test`, Ism: `Test Ega`, Telefon: `+998901112233`, Parol: `Parol1234` → yuborish.
- **Kutilgan:** `201`; ega darhol tizimga kiradi (bosh sahifa ochiladi); rol `OWNER`; slug `baraka-test`; tarif `STANDARD`, muddati ~14 kun; javob `{ accessToken, user }`; bazada 5 ta xarajat toifasi yaratiladi (Xarajatlar bo'limida ko'rinadi); `rt` cookie `HttpOnly`.

### REG-002 — Band telefon · P1 · Public
- **Oldin:** REG-001 dagi do'kon mavjud.
- **Qadam:** yangi do'kon ochishga urinish, lekin telefon `+998901112233` (eski raqam).
- **Kutilgan:** `409 PHONE_TAKEN`; sahifada tushunarli o'zbekcha xabar; yangi do'kon yaratilmaydi.
- **Havola:** api.md 2, arxitektura 7.1

### REG-003 — Qisqa parol · P1 · Public
- **Oldin:** yangi raqam `+998901112234`.
- **Qadam:** parol `Parol123` (7 belgi) bilan yuborish.
- **Kutilgan:** `400 VALIDATION_ERROR`, `details.fields` da parol maydoni; do'kon yaratilmaydi.
- **Havola:** arxitektura 10.2 (kamida 8 belgi)

### REG-004 — Parol telefon bilan bir xil · P2 · Public
- **Oldin:** yangi raqam `+998901112235`.
- **Qadam:** parol qilib raqamning o'zini yozish: `998901112235`.
- **Kutilgan:** `400 VALIDATION_ERROR`; akkaunt yaratilmaydi.
- **Havola:** arxitektura 10.2

### REG-005 — Bir xil nom, boshqa telefon · P1 · Public
- **Oldin:** `baraka-test` slug'i band.
- **Qadam:** yangi raqam bilan do'kon nomi `Baraka Test` qilib ro'yxatdan o'tish.
- **Kutilgan:** `201`; slug avtomatik `baraka-test-2`; eski do'kon ma'lumoti o'zgarmaydi.
- **Havola:** arxitektura 7.1

### REG-006 — Limit: soatiga 3 ta · P1 · Public
- **Oldin:** bitta IP (bitta Wi-Fi) dan bu soatda ro'yxatdan o'tilmagan.
- **Qadam:** ketma-ket 3 marta ro'yxatdan o'tish (har biri yangi raqam bilan), keyin 4-chisini yuborish.
- **Kutilgan:** birinchi 3 tasi `201`; 4-chisi `429 TOO_MANY_REQUESTS`; 4-do'kon yaratilmaydi.
- **Havola:** arxitektura 10.2

### REG-007 — Bo'sh maydonlar · P2 · Public
- **Oldin:** ro'yxatdan o'tish sahifasi ochiq.
- **Qadam:** Do'kon nomini bo'sh qoldirib, qolganini to'ldirib yuborish.
- **Kutilgan:** `400 VALIDATION_ERROR`; maydon yonida xabar; yuborish tugmasi qayta bosilguncha kutadi.

### REG-008 — Javobda parol yo'q · P2 · Public
- **Oldin:** REG-001 javobi.
- **Qadam:** `POST /api/auth/register` javobini Swagger'da ko'rish.
- **Kutilgan:** `user` ichida `password` yoki `passwordHash` maydoni yo'q; javobda telefon to'liq qaytadi, boshqa xodimning ma'lumoti yo'q.

### REG-009 — Forma xabarlari o'zbekcha va tushunarli · P3 · Public
- **Oldin:** ro'yxatdan o'tish sahifasi ochiq.
- **Qadam:** bo'sh formani yuborish, keyin noto'g'ri telefon (`12345`) kiritish.
- **Kutilgan:** xabarlar o'zbekcha, maydon yonida ko'rinadi; "undefined", "null" yoki inglizcha matn chiqmaydi; ortiqcha bo'sh joy yo'q.

## 2. Kirish va sessiya

### AUTH-001 — To'g'ri kirish · P0 · Public
- **Oldin:** REG-001 egasi mavjud, chiqib turibdi.
- **Qadam:** "Kirish" sahifasi → `+998901112233` / `Parol1234` → kirish.
- **Kutilgan:** `200`; `accessToken` javobda; ega bosh sahifaga tushadi; `rt` cookie `HttpOnly`; sahifa yangilanganda sessiya saqlanadi (`POST /api/auth/refresh` yangi token beradi).

### AUTH-002 — Xato parol · P0 · Public
- **Oldin:** mavjud ega raqami.
- **Qadam:** `+998901112233` / `XatoParol1` → kirish.
- **Kutilgan:** `401 INVALID_CREDENTIALS`; sahifada aynan "Telefon yoki parol noto'g'ri" xabari; sessiya ochilmaydi.

### AUTH-003 — Mavjud bo'lmagan telefon · P1 · Public
- **Oldin:** `+998909999999` bazada yo'q.
- **Qadam:** shu raqam va ixtiyoriy parol bilan kirishga urinish.
- **Kutilgan:** `401 INVALID_CREDENTIALS`, xabar AUTH-002 bilan **bir xil** (raqam bor-yo'qligi bildirilmaydi).

### AUTH-004 — Limit: daqiqasiga 5 ta · P1 · Public
- **Oldin:** bitta IP dan bu daqiqada kirish urinishi bo'lmagan.
- **Qadam:** noto'g'ri parol bilan ketma-ket 5 marta kirishga urinish, keyin 6-chisini.
- **Kutilgan:** 1–5: `401 INVALID_CREDENTIALS`; 6-chisi: `429 TOO_MANY_REQUESTS`; 1 daqiqadan keyin yana `401` ishlaydi.
- **Havola:** arxitektura 10.2

### AUTH-005 — Bloklangan xodim kirishi · P1 · Public
- **Oldin:** ega xodimni bloklagan (`POST /api/users/:id/block`).
- **Qadam:** bloklangan xodim telefoni va paroli bilan kirishga urinish.
- **Kutilgan:** `403 USER_BLOCKED`; token berilmaydi; sahifada "Xodim bloklangan" xabari.

### AUTH-006 — Chiqish (logout) · P0 · Hamma
- **Oldin:** foydalanuvchi tizimda.
- **Qadam:** menyudan "Chiqish" bosish.
- **Kutilgan:** `204`; bosh (kirish) sahifasiga qaytadi; `rt` cookie o'chadi; o'sha eski cookie bilan `POST /api/auth/refresh` → `401`.

### AUTH-007 — Eski refresh token qayta kelsa · P1 · Public
- **Oldin:** AUTH-001 dan olingan `rt` cookie nusxasi saqlangan; foydalanuvchi bir marta refresh qilgan.
- **Qadam:** eski (allaqachon almashgan) cookie bilan `POST /api/auth/refresh` yuborish.
- **Kutilgan:** `401`; barcha sessiyalar yopiladi — joriy brauzerdagi `GET /api/auth/me` ham `401` beradi.
- **Havola:** arxitektura 10.2

### AUTH-008 — Token muddati va 401 · P2 · Hamma
- **Oldin:** tizimga kirilgan.
- **Qadam:** tarmoqni o'chirib 16 daqiqa kutish (yoki tokenni xotiradan o'chirish), keyin "Tovarlar" bo'limini ochish.
- **Kutilgan:** dastur avtomatik refresh qilib sahifani ochadi; refresh ham bo'lmasa — kirish sahifasiga qaytaradi va qayta kirishni so'raydi (oq ekran yoki 500 chiqmaydi).

## 3. Parolni almashtirish

### PWD-001 — Yangi xodimda majburiy almashtirish · P0 · CASHIER
- **Oldin:** ega `POST /api/users` bilan kassir yaratgan (`mustChangePassword = true`).
- **Qadam:** yangi kassir o'z telefoni va vaqtincha paroli bilan kiradi; keyin "Tovarlar" bo'limiga o'tishga urinadi.
- **Kutilgan:** kirgach "Parolni almashtirish" sahifasi ochiladi; boshqa bo'limga o'tib bo'lmaydi (`403 PASSWORD_CHANGE_REQUIRED`); `GET /api/auth/me` ishlaydi.

### PWD-002 — Parolni almashtirish · P0 · Hamma
- **Oldin:** PWD-001 holati.
- **Qadam:** joriy parol + yangi `YangiParol1` ni kiritib saqlash; keyin chiqib, yangi parol bilan kirish.
- **Kutilgan:** `204`; endi barcha ruxsatli bo'limlar ochiladi; `mustChangePassword = false`; yangi parol ishlaydi.

### PWD-003 — Xato joriy parol · P1 · Hamma
- **Oldin:** foydalanuvchi tizimda, parol almashtirish sahifasi ochiq.
- **Qadam:** joriy parolni noto'g'ri yozib, yangi parol bilan yuborish.
- **Kutilgan:** `401 INVALID_CREDENTIALS`; parol o'zgarmaydi; eski parol bilan kirish ishlayveradi.

### PWD-004 — Boshqa sessiyalar yopiladi · P1 · Hamma
- **Oldin:** bir xodim ikki brauzerda kirgan.
- **Qadam:** 1-brauzerda parolni almashtirish; 2-brauzerda sahifani yangilash.
- **Kutilgan:** 1-brauzer ishlayveradi; 2-brauzer kirish sahifasiga chiqariladi (eski `rt` → `401`).

### PWD-005 — Yangi parol qisqa bo'lsa · P2 · Hamma
- **Oldin:** parol almashtirish sahifasi ochiq.
- **Qadam:** yangi parolga 7 belgili parol (masalan, `Qisqa12`) kiritib saqlash.
- **Kutilgan:** `400 VALIDATION_ERROR` (parol kamida 8 belgi); parol o'zgarmaydi; eski parol bilan kirish ishlayveradi.
