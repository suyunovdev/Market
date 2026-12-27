# Test rejasi — Market platformasi (T-10)

Holat: qoralama, v1.0 (16.12.2026)
Egasi: Muhammad Tovboyev (QA)
Asos: `docs/arxitektura.md` v1.0. Hujjat faqat PR orqali o'zgartiriladi.

## 1. Maqsad

Market platformasida xatolarni ishlab chiqarishga chiqishdan oldin topish va
har bir xato bir xil, tushunarli ko'rinishda yozilishini ta'minlash.

## 2. Qamrov

Sinovdan o'tadi (arxitektura 1-bo'lim, MVP):

- ro'yxatdan o'tish, login, sessiya, tariflar va limitlar
- filiallar, xodimlar va rollar
- tovar katalogi (shtrix-kod, rasm, Excel import)
- ombor: kirim, qoldiq, hisobdan chiqarish, inventarizatsiya, ko'chirish
- kassa: smena, sotuv, chek, qaytarish
- mijozlar va qarz daftar, yetkazib beruvchilar, xarajatlar
- hisobotlar va dashboard
- onlayn vitrina, Telegram bot, super-admin paneli
- landing sahifasi (`landing/`)

Sinovdan tashqarida (arxitektura 1-bo'lim, "MVP'da yo'q"):
offline kassa, fiskal chek, ko'p valyuta, onlayn to'lov (Click/Payme),
SMS, tarozi shtrix-kodlari, mobil ilova.

## 3. Sinov turlari va ustuvorligi

1. **Tenant izolyatsiyasi** (10.1) — eng muhim. Do'kon A xodimi do'kon B
   ma'lumotini id bilan o'qish/tahrirlash/o'chirishga uringanda har doim
   404 yoki bo'sh ro'yxat.
2. **Rollar matritsasi** (9-bo'lim) — har rol uchun taqiqlangan amal 403,
   filial tekshiruvi 403 BRANCH_FORBIDDEN.
3. **Pul va qoldiq qoidalari** (7.3–7.8) — yaxlitlash, to'lovlar yig'indisi,
   manfiy qoldiq, qaytarish summasi, qarz hisobi, smena kassasi.
4. **Sessiya va xavfsizlik** (10.2–10.3) — token muddati, bloklash darhol
   kuchga chiqishi, mustChangePassword, ochiq endpointlarda ortiqcha ma'lumot
   chiqmasligi.
5. **Funksional oqimlar** — ro'yxatdan o'tishdan birinchi sotuvgacha,
   onlayn buyurtma, to'lov va qaytarish.
6. **UI** — har sahifada 4 holat (yuklanmoqda, bo'sh, xato, ma'lumot),
   xato matnlari o'zbekcha, forma tekshiruvlari.
7. **Landing** — havolalar, mobil ko'rinish, matn xatolari.

Backend'ning majburiy unit va e2e testlari (12-bo'limdagi ro'yxat) ham shu
rejaga tegishli — ular PR'da CI'da tekshiriladi.

## 4. Muhitlar

| Muhit     | Manzil                         | Ma'lumot        |
|-----------|--------------------------------|-----------------|
| local     | localhost:5173                 | Seed (soxta)    |
| staging   | market.84-46-252-77.sslip.io   | Seed (soxta)    |
| production| domen T-42 da                  | Haqiqiy         |

### Ikki test do'koni: **A** va **B** (TZ, T-10 3-band)

Hozircha staging'da do'kon tushunchasining o'zi yo'q: baza sxemasi (T-05) va
ro'yxatdan o'tish (T-12) hali main'ga chiqmagan. Shuning uchun:

- **Kim:** ikki test do'konini QA (Muhammad Tovboyev) ro'yxatdan o'tkazadi.
- **Qachon:** T-12 staging'ga chiqqan kuni, 29.12 regressidan oldin.
- **Qanday:** staging saytida A va B do'konlari alohida soxta telefon va ism
  bilan ro'yxatdan o'tkaziladi; login va parollar chatga yozilmaydi.
- **Zaxira reja:** T-12 28.12 gacha chiqmasa, Ilyos va Behruzbekdan seed'ga
  A va B do'konlarini qo'shishni so'raymiz, regress esa local seed bilan
  boshlanadi.

Har bir keys ikkala do'kon bilan ham tekshiriladi: A do'kon xodimi B do'kon
ma'lumotiga yeta olmasligi kerak (arxitektura 10.1).

Qoidalar:
- Sinov faqat local va staging'da. Production'da faqat Ilyos ruxsati bilan,
  haqiqiy mijoz ma'lumotini skrinshotga yoki chatga olmaymiz (10.4).
- Testda faqat soxta telefon va ism ishlatiladi. Parol va token yozilmaydi.
- Bug'ni teslim qilganda muhit, brauzer/tizim versiyasi va vaqt (UTC+5)
  ko'rsatiladi.

## 5. Test holati formati

Har bir modul alohida faylda: `docs/qa/keyslar/<modul>.md`
(masalan `auth-dokon.md`, `tenant-ajratish.md`).

Kalit: `<PREFIKS>-<3 xona>` — masalan `REG-001`, `PWD-003`, `TEN-006`.
ID bir xil yoziladi: keys sarlavhasida, natija faylida
(`docs/qa/natijalar/...`) va GitHub issue sarlavhasida — qisqa chiziq bilan,
bo'sh joysiz: `REG-003`.

Har bir holatda bo'ladi:

- ID, sarlavha, ustuvorlik: P0 — kritik, P1 — yuqori, P2 — o'rta, P3 — past
- oldingi shart (qaysi rol, qaysi muhit, qaysi ma'lumot)
- qadamlar
- kutilgan natija (matn va HTTP kod / xato kodi, masalan `422 PAYMENT_MISMATCH`)
- havola: arxitektura yoki api.md bo'limi

Modul kodlari: AUTH, TENANT, ROLES, CATALOG, STOCK, SHIFT, SALE, RETURN,
DEBT, EXP, REPORT, ORDER, TG, PLAN, ADMIN, UI, LAND.

### Prefiks → modul (`bug.yml` dagi modul)

`bug.yml` dagi modul ro'yxati bitta manba. Keys prefiksi shu jadvaldan
olinadi: masalan `REG-003` yiqilsa, xato `bug.yml` da **AUTH** moduliga
yoziladi.

| Prefiks | Modul (bug.yml) | Nima tekshiriladi |
|---------|-----------------|-------------------|
| REG, AUTH, PWD | AUTH | Ro'yxatdan o'tish, kirish, parol |
| TEN | TENANT | Do'konlarni ajratish |
| ROLE, USR, BR | ROLES | Rollar, xodimlar, filiallar |
| CAT | CATALOG | Mahsulot va kategoriya |
| RCP, STK, MOV | STOCK | Kirim, qoldiq, omborlar orasida ko'chirish |
| RTN | RETURN | Qaytarish |
| SHF | SHIFT | Smena |
| SAL, PAY, DSC, IDM, CHK, KEY, HIS | SALE | Sotuv, to'lov, kassa tarixi |
| DBT | DEBT | Qarz |
| EXP | EXP | Xarajat |
| INV, RPT | REPORT | Inventarizatsiya, hisobot |
| ONL | ORDER | Onlayn buyurtma |
| TGL | TG | Telegram bot |

Yangi prefiks yoki modul qo'shilsa — shu jadvalga ham yoziladi.

## 6. Xato (bug) yozish qoidasi

Xato GitHub'da "Bug report" formasi orqali ochiladi
(`.github/ISSUE_TEMPLATE/bug.yml`).

Sarlavha: `[<modul>] qisqa tavsif` — masalan `[SALE] 422 o'rniga 500 qaytadi`.

Majburiy maydonlar (`bug.yml` dagi `required: true`): qisqacha tavsif,
muhit, rol, modul, ustuvorlik, qadamlar, kutilgan natija, haqiqiy natija,
ikkita tekshiruv belgisi: «Testda soxta ma'lumot ishlatdim (haqiqiy mijoz yoki
do'kon ma'lumoti yo'q)» va «Parol, token yoki sir skrinshot/matnda yo'q». Ixtiyoriy maydonlar: «Takrorlanadimi» tanlovi (har doim / ba'zan /
bir marta bo'ldi — chunki dublikat sotuv kabi xatolar har doim ham
takrorlanmaydi), hujjat havolasi (`ref`) va qo'shimcha ma'lumot. Ixtiyoriy
maydonlarni ham iloji bo'lsa to'ldiramiz.

### Ustuvorlik

| Daraja | Nomi (TZ)       | Qachon                                                    |
|--------|-----------------|-----------------------------------------------------------|
| P0     | kritik          | Pul yoki qoldiq noto'g'ri, boshqa do'kon ma'lumoti ko'rinadi, sotib bo'lmaydi |
| P1     | yuqori          | Asosiy oqim ishlamaydi, aylanib o'tish yo'li bor |
| P2     | o'rta           | Noqulay yoki chiroysiz, lekin ishlaydi (masalan, qidiruv katta-kichik harfni ajratadi) |
| P3     | past            | Matn, kichik ko'rinish |

Bir xatoda bir necha daraja bo'lsa — eng yuqorisi yoziladi.

Xulosa: bug yopilishi uchun tuzatuvchi PR'da aynan `Fixes #N` (yoki
`Closes #N`) bo'lishi va QA qayta tekshirishi kerak.

## 7. Kirish va chiqish mezonlari

Kirish (sinovni boshlash uchun):
- staging'ga o'sha kundagi main deploy qilingan, `/api/health` javob beradi
- seed ma'lumot yuklangan (ega, manager, kassir, omborchi, ikki do'kon)
- Swagger `/api/docs` ochiq (staging'da) va test holatlari yozilgan

Chiqish (relizga tayyor):
- P0 va P1 xatolar yo'q
- barcha P0 test holatlari o'tgan, qolganlari 95%+ o'tgan
- oxirgi CI qizil emas, tenant e2e testi yashil
- ochiq P2/P3 xatolar ro'yxati va kechiktirish sababi yozilgan

## 8. Ishni taqsimlash va muddat

| Ish                                  | Muddat        |
|--------------------------------------|---------------|
| Test rejasi + bug formasi (T-10)     | 23.12.2026    |
| Login/ro'yxatdan o'tish holatlari (T-25) | 29.12.2026 |
| Tenant va rollar matritsasi holatlari| 29.12.2026    |
| UI va landing tekshiruvi              | 22.01.2027 (T-68), 26.01.2027 (T-69) |

**Regress jadvali:** har seshanba staging'da regress o'tkaziladi (demodan bir kun
oldin). Regress kunlari: 29.12.2026, 05.01.2027, 12.01.2027, 19.01.2027,
26.01.2027. 31.01.2027 (yakshanba) — barcha keyslar bo'yicha to'liq regress
(`docs/qa/natijalar/2027-01-31.md`), 01.02.2027 — pilot cheklisti (T-78). O'sha kuni yangi tayyor modullar ham, avvalgi modullar ham qayta
tekshiriladi; natija jadvali `docs/qa/natijalar/<sana>.md` ga yoziladi, xatolar
GitHub issue bo'lib ochiladi. Regress kuni kela olmasangiz, oldindan Ilyosga
ayting — boshqa kunga ko'chirish mumkin, lekin tashlab ketilmaydi.

Har bir yangi modul egasi o'z endpoint'ini `test/tenant.e2e-spec.ts`
jadvaliga qo'shadi; QA o'sha jadvalni o'qib qo'lda ham tekshiradi.
