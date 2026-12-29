# TZ: Dalerjon — Frontend-1 (yetakchi)

| | |
| --- | --- |
| **Rol** | Frontend yetakchisi: skelet, tema, menyu va rollar; dizayn tokenlari va UI kit; kirish va ro'yxatdan o'tish; xodimlar, filiallar, sozlamalar; super-admin paneli; onlayn buyurtmalar sahifasi |
| **Papkalar** | `frontend/src/app/`, `auth/`, `branch/`, `layouts/` (PosLayout va PublicLayout'dan tashqari), `pages/auth/`, `pages/staff/`, `pages/settings/`, `pages/profile/`, `pages/admin/`, `pages/orders/`; `docs/dizayn/tokenlar.md`, `docs/dizayn/ui-kit.md` |
| **Review juftligi** | Muhammad Majidov |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.1, 7.2, 9-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.1–4.4, 4.12 (panel), 4.13, 4.14 |

Siz frontendning "skeleti va yuzi"siz: foydalanuvchi birinchi ko'radigan sahifa (ro'yxatdan o'tish), kim qaysi sahifani ko'rishi va butun ilovaning ko'rinishi sizga bog'liq. Boshqa frontendchilar sizning layout, menyu va qoidalaringiz ustida ishlaydi.

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-07 | Frontend skeleti: tema, menyu, rol himoyasi | — | 23.12 | Butun frontend |
| T-09 | Dizayn tokenlari va UI kit | qoralama 30.12 | 02.01 | o'zingiz (T-07), Niginaxon (T-22), Husanjon (T-20) |
| T-18 | Kirish, ro'yxatdan o'tish va parol sahifalari | — | 29.12 | Demo №1 |
| T-19 | Xodimlar, filiallar va sozlamalar sahifalari | — | 30.12 | Demo №1 |
| T-36 | Filial tanlagich, profil va tarif sahifasi | — | 09.01 | — |
| T-49 | Super-admin paneli | — | 19.01 | Demo 20.01 |
| T-62 | Buyurtmalar sahifasi va Telegram'ni ulash | — | 26.01 | Demo №3 |
| T-74 | Xatolarni tuzatish: umumiy sahifalar, sozlamalar, buyurtmalar | — | 31.01 | Pilot |

---

## T-07 · Frontend skeleti: tema, menyu, rol himoyasi · 23.12

**Maqsad:** skeletni Market'ga moslash — boshqa frontendchilar 24.12 dan sahifa yozishni boshlaydi. Tuzilma — `arxitektura.md` 5.

Skeletda (T-01, Ilyos) Vite + React 19 + AntD 6 + TanStack Query + React Router, `api/client.ts` (refresh bilan), `AuthProvider`, `MainLayout` va login sahifasi **ishlaydi**. Siz:

1. **Rollar:** `Role` tipi va `menu.ts` — 5.1-jadvaldagi hamma sahifa (hali yo'qlari — "Tez kunda" bo'sh sahifa bilan), har birida `roles`. Menyu va `RequireRole` bitta shu ro'yxatdan o'qiydi.
2. **Yo'naltirish:** kirgandan keyin rolga qarab (5.1 ostidagi qoida); `mustChangePassword` → `/change-password`; 403 va 404 sahifalari.
3. **Layout'lar:** `MainLayout` (chap menyu, header'da do'kon nomi, foydalanuvchi menyusi), `AuthLayout`. `PosLayout` (Niginaxon) va `PublicLayout` (Muhammad Majidov) uchun bo'sh fayl va yo'l.
4. **Tema:** `theme.ts` — T-09 tokenlari (28.12 dan T-09 ham sizda: qoralama 30.12, yakuniysi 02.01). Komponentlarda rang kodi yo'q.
5. **`BranchProvider` / `useBranch()`** — stub: CASHIER/STOREKEEPER uchun `me.branchId`, boshqalar uchun birinchi filial. T-36 da tanlagich qo'shiladi.
6. `lib/labels.ts` — rollar nomlari skeletda bor (`ROLE_MAP`). Ranglarini T-09 tokenlariga moslang; boshqa holatlar shu faylga shu tuzilmada qo'shiladi.
7. Staging'da "STAGING" belgisi (`VITE_APP_ENV`).
8. `docs/frontend.md` (1 sahifa): yangi sahifa qanday qo'shiladi (menu → router → api hook → sahifa), 4 holat qoidasi.

**Qayerdan boshlash:** F-2 dagi `frontend/src/app/menu.ts` va `router.tsx` — aynan shu tuzilma.

**Qabul mezoni**

- [ ] Har rol kirganda o'z sahifasiga tushadi va faqat o'z menyusini ko'radi
- [ ] Ruxsatsiz yo'l qo'lda yozilsa — 403 sahifasi
- [ ] Tema tokenlardan, komponentlarda rang kodi yo'q
- [ ] `docs/frontend.md` — boshqa frontendchi unga qarab sahifa qo'sha oladi

## T-09 · Dizayn tokenlari va UI kit · 02.01 (qoralama 30.12)

> **28.12 dagi taqsimot:** bu task Nurmuhammaddan sizga o'tdi. Avvalgi muddat — 26.12, yangisi — 02.01.

**Maqsad:** butun ilova bitta rang, shrift va o'lchamlar tizimida. Tokenlarni `theme.ts` ga o'zingiz ko'chirasiz (T-07).

1. **Tokenlar** (`docs/dizayn/tokenlar.md`): ranglar — asosiy (brend), muvaffaqiyat, ogohlantirish, xato, neytrallar; matn darajalari; shrift (o'zbek lotin harflari `o'`, `g'` to'g'ri chiqadigan, masalan Inter yoki Manrope); o'lchamlar (bo'shliqlar, burchak radiusi); AntD token nomlari bilan (`colorPrimary`, `borderRadius` ...).
2. **Kontrast:** har matn/fon juftligi WCAG AA (≥ 4,5:1, katta matn ≥ 3:1) — jadvalda kontrast qiymati bilan. Hover va bosilgan holatlar ham.
3. **Holat ranglari** — `labels.ts` uchun: buyurtma holatlari, hujjat holatlari (qoralama, o'tkazilgan, bekor), harakat turlari (kirim, sotuv, qaytdi, hisobdan chiqarildi, inventarizatsiya, ko'chirish), qarz (qizil) — har biri nom va rang bilan.
4. **UI kit** (Figma shart emas — kodda): tokenlar `frontend/src/app/theme.ts` da; tugmalar, inputlar, jadval, drawer, modal, kartalar, teglar, bo'sh holat va xato holati shu tema bilan qanday ko'rinishi — `docs/dizayn/ui-kit.md` da skrinshotlar bilan. Pul, miqdor va telefon inputlari — Niginaxonning T-22 komponentlari: ular tayyor bo'lgach skrinshotni yangilang.
5. Faqat yorug' tema (qorong'i — keyin).

**Qayerdan boshlash:** F-2 dagi `docs/dizayn/tokenlar.md` (kontrast jadvali bilan) — tayyor namuna.

**Qabul mezoni**

- [ ] `tokenlar.md` da hamma token AntD nomi bilan
- [ ] Hamma juftlik AA kontrastdan o'tadi (jadvalda)
- [ ] Holatlar nomi va rangi bitta jadvalda
- [ ] Tokenlar `theme.ts` da, asosiy komponentlar skrinshoti `docs/dizayn/ui-kit.md` da

## T-18 · Kirish, ro'yxatdan o'tish va parol sahifalari · 29.12

**Maqsad:** do'kon egasi bir daqiqada do'kon ochadi. API — `api.md` 4.1 (T-11 — Jahongir, T-12 — Muhammadali; kontrakt 30.12).

1. **`/login`:** telefon (`PhoneInput` — Niginaxon T-22; tayyor bo'lmasa vaqtincha oddiy input) + parol. Xatolar: `INVALID_CREDENTIALS`, `USER_BLOCKED`, `STORE_BLOCKED`, `TOO_MANY_REQUESTS` — har biriga tushunarli matn. "Do'kon ochish" havolasi.
2. **`/register`:** do'kon nomi, ismingiz, telefon, parol, parolni takrorlash. Ostida: "14 kun bepul sinov, karta kerak emas". `PHONE_TAKEN` → maydon ostida "Bu raqam bilan do'kon ochilgan. Kirish". Muvaffaqiyat → `/dashboard` va kutib olish xabari ("Birinchi tovaringizni qo'shing").
3. **`/change-password`:** joriy, yangi, takrorlash; muvaffaqiyatdan keyin rolga qarab yo'naltirish.
4. Formalar mobil ekranda ham qulay (ega ko'pincha telefondan ochadi).
5. Kirgan foydalanuvchi `/login` yoki `/register` ga kirsa — o'z sahifasiga yo'naltiriladi.

**Qabul mezoni**

- [ ] Yangi do'kon ro'yxatdan o'tadi va darhol ichkariga kiradi
- [ ] Har xato kodi uchun o'zbekcha tushunarli matn
- [ ] 375 px kenglikda formalar buzilmaydi
- [ ] Yuklanish paytida tugma bloklanadi (ikki marta yuborilmaydi)

## T-19 · Xodimlar, filiallar va sozlamalar sahifalari · 30.12

**Maqsad:** ega jamoasini va do'konini sozlaydi. API — `api.md` 4.3, 4.4 (T-16, T-17 — Jahongir, kontrakt 24–25.12).

1. **`/staff`:** jadval (ism, telefon, rol, filial, holat, oxirgi kirish), qidiruv va filtrlar; qo'shish va tahrir — drawer. Rol tanlanganda: CASHIER/STOREKEEPER → filial majburiy. MANAGER uchun rol ro'yxatida faqat Kassir va Omborchi. Bloklash va parolni tiklash — `ConfirmButton` bilan.
2. **`/settings`** — tablar:
   - **Do'kon:** nom, telefon, manzil; vitrina manzili (`slug`) — yozayotganda `slug-available` bilan tekshiruv;
   - **Filiallar:** ro'yxat, qo'shish, nofaol qilish (`LAST_BRANCH` xabari);
   - **Kassa va chek:** manfiy qoldiq, kassir chegirmasi %, chek kengligi, chek ostidagi matn;
   - **Onlayn savdo:** yoqish, filial, yetkazib berish va narxi, eng kam summa, vitrina va Telegram havolalari (nusxa olish tugmasi bilan). Tarif ruxsat bermasa — `PLAN_FEATURE_UNAVAILABLE` → "Standart tarifda mavjud".
   - MANAGER — hammasi faqat ko'rish uchun.
3. Tarif limiti xatosi (`PLAN_LIMIT_REACHED`) — umumiy xabar: "Tarifingizda {limit} ta {resource} mumkin. Tarifni oshirish uchun biz bilan bog'laning".

**Qabul mezoni**

- [ ] Ega xodim qo'shadi, rolini va filialini o'zgartiradi, bloklaydi
- [ ] Sozlamalar saqlanadi; menejer faqat ko'radi
- [ ] Vitrina havolasi nusxalanadi va ochiladi
- [ ] Har sahifada yuklanish, bo'sh va xato holatlari

## T-36 · Filial tanlagich, profil va tarif sahifasi · 09.01

**Maqsad:** ko'p filialli do'kon va tarif ko'rsatkichi. API — `GET /api/branches`, `GET /api/store/plan` (T-26 — Behruzbek, kontrakt 04.01).

1. **Filial tanlagich** (header, OWNER va MANAGER): filiallar + "Hamma filiallar" (faqat ro'yxat va hisobot sahifalarida; kassa va kirimda aniq filial kerak). Tanlov `localStorage`da (o'qish/yozish `try/catch` bilan). `useBranch()` endi `{ branchId, setBranchId, allowAll }`.
2. **`/profile`:** ism, telefon, rol, filial; parolni almashtirish havolasi. (Telegram — T-62 da.)
3. **Tarif** (`/settings` → "Tarif" tabi): joriy tarif, sinov muddati qolgan kunlar, limitlar va foydalanish (progress bar), tariflar jadvali (`GET /api/plans`), "Tarifni oshirish" — Telegram yoki telefon orqali bog'lanish.
4. **Sinov banneri:** sinov tugashiga ≤ 3 kun qolganda yoki tarif FREE ga tushganda header ostida ogohlantirish.

**Qabul mezoni**

- [ ] Filial almashtirilganda sahifa ma'lumoti o'sha filialniki bo'ladi
- [ ] Kassir va omborchi filial tanlagichni ko'rmaydi
- [ ] Tarif sahifasida limit va foydalanish to'g'ri

## T-49 · Super-admin paneli · 19.01

**Maqsad:** platforma egasi do'konlarni boshqaradi. API — `api.md` 4.14 (T-43 — Behruzbek, kontrakt 12.01), dizayn — T-40 (Nurmuhammad).

1. **`/admin`:** statistika kartalari (`/admin/stats`), do'konlar jadvali — qidiruv, tarif va holat filtrlari, sinovdagilar belgisi, muddati yaqinlashganlar ajratilgan.
2. **`/admin/stores/:id`:** do'kon ma'lumoti, foydalanish, to'lovlar tarixi; "Tarif berish" (tarif, oylar, summa, izoh) va "Bloklash / Blokdan chiqarish" (sabab bilan, `ConfirmButton`).
3. SUPER_ADMIN menyusida faqat shu sahifalar.

**Qabul mezoni**

- [ ] Super-admin do'konni topadi, tarif beradi va bloklaydi
- [ ] Tarif berilgandan keyin muddat va to'lov darhol ko'rinadi
- [ ] Boshqa rol `/admin` ni ocholmaydi

## T-62 · Buyurtmalar sahifasi va Telegram'ni ulash · 26.01

**Maqsad:** xodim onlayn buyurtmani ko'radi va boshqaradi. API — `api.md` 4.12 (panel), 4.13 (T-59 — Husanjon, T-57 — Behruzbek; kontrakt 19.01).

1. **`/orders`:** holat bo'yicha tablar (Yangi, Tasdiqlangan, Tayyor, Topshirilgan, Bekor) son belgisi bilan; jadval (№, vaqt, xaridor, telefon — bosilsa qo'ng'iroq, olib ketish/yetkazish, summa, holat). Har 30 soniyada yangilanadi.
2. **Buyurtma drawer'i:** tovarlar (har qatorda hozirgi `available` — yetmasa qizil), manzil, izoh; tugmalar holatga qarab: "Tasdiqlash", "Tayyor", "Bekor qilish" (sabab bilan), "Kassada topshirish" → `/pos?orderId=…` (Niginaxon T-64).
3. **Menyu belgisi:** `GET /orders/pending-count` (30 soniyada) — "Buyurtmalar" yonida yangi buyurtmalar soni; yangi buyurtma kelganda qisqa ovozli signal (brauzer ruxsat bersa).
4. **Telegram'ni ulash** (`/profile`, OWNER va MANAGER): "Ulash" → `POST /telegram/link-code` → havolani ochish tugmasi va QR; "Ulangan ✓" va "Uzish".

**Qabul mezoni**

- [ ] Yangi buyurtma 30 soniya ichida ro'yxatda va menyu belgisida paydo bo'ladi
- [ ] Holatlar faqat ruxsat etilgan tartibda o'zgaradi, xatolar tushunarli
- [ ] Xodim Telegram'ni ulaydi va yangi buyurtma xabarini oladi

## T-74 · Xatolarni tuzatish: umumiy sahifalar, sozlamalar, buyurtmalar · 31.01

1. QA va Nurmuhammad (T-67) ro'yxatidagi sizning sahifalaringizga oid xatolar: avval kritik, keyin yuqori.
2. Har tuzatish — alohida PR (`fix/T-74-...`), skrinshot bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Mobil ekranda (375 px) kirish, ro'yxatdan o'tish va buyurtmalar buzilmaydi

---

## Yetakchi sifatida

- Frontend arxitekturasi va umumiy qoidalar (`app/`, `layouts/`, `menu.ts`, `docs/frontend.md`) sizda. Boshqa frontendchilarning PR'larida qoidalarga rioya qilinganini tekshirasiz.
- Har seshanba Ilyosga 3 qator: nima tayyor, nima kechikyapti, qanday xavf bor.
- Frontend jamoadoshlari qotib qolsa — birinchi yordam sizdan.
- H2 (T-07 + T-18 + T-19) — Demo №1 asosan sizning sahifalaringiz. Kechikish xavfini 27.12 da ayting.
- T-09 (28.12 dan sizda): tokenlarni butun frontend kutadi — qoralamani 30.12 da bering.
- Backendchilar ham sahifa yozadi: Husanjon (T-20, T-29), Jahongir (T-39, T-53). Ularning frontend PR'larini siz ham ko'rasiz.
