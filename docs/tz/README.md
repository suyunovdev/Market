# Texnik topshiriqlar (TZ)

Har bir jamoa a'zosi uchun alohida TZ. Avval umumiy hujjatlarni o'qing, keyin o'zingiznikini:

1. [arxitektura.md](../arxitektura.md) — tizim qanday tuzilgan, qoidalar (hamma uchun majburiy).
2. [api.md](../api.md) — endpoint'lar va javob shakllari (backend va frontend uchun majburiy).
3. O'z TZ'ingiz (pastdagi jadvaldan).

Barcha tasklar bitta jadvalda: [tasklar.csv](tasklar.csv). Treker — GitHub **Issues** va **Projects** (har task — bitta issue, qabul mezoni ichida).

## Jamoa

| Kim | Rol | Doira | TZ | Tasklar | Review juftligi |
| --- | --- | --- | --- | --- | --- |
| Behruzbek Habibulaev | BE-1 (backend yetakchisi) | Tariflar, super-admin, Telegram bot | [behruzbek-backend-1.md](behruzbek-backend-1.md) | 4 | Husanjon |
| Husanjon Isomiddinov | BE-2 | Baza sxemasi, katalog, ombor, onlayn buyurtma; tovarlar va kirim sahifalari | [husanjon-backend-2.md](husanjon-backend-2.md) | 11 | Behruzbek |
| Muhammadali Axmadov | BE-3 | Umumiy utilitlar, smena, sotuv, chek, qaytarish; ro'yxatdan o'tish, do'konlarni ajratish | [muhammadali-backend-3.md](muhammadali-backend-3.md) | 9 | Jahongir |
| Soliyev Jahongir | BE-4 | Kirish va sessiyalar, xodimlar, filiallar, mijozlar va qarz, yetkazib beruvchilar, xarajat, hisobotlar; mijozlar sahifalari | [jahongir-backend-4.md](jahongir-backend-4.md) | 11 | Muhammadali |
| Dalerjon | FE-1 (frontend yetakchisi) | Skelet, UI kit, kirish, sozlamalar, xodimlar, super-admin, buyurtmalar | [dalerjon-frontend-1.md](dalerjon-frontend-1.md) | 8 | Muhammad Majidov |
| Muhammad Majidov | FE-2 | Ombor sahifalari (inventarizatsiya, ko'chirish), import, onlayn vitrina | [majidov-frontend-2.md](majidov-frontend-2.md) | 4 | Dalerjon |
| Niginaxon Shomurodova | FE-3 | Kassa ekrani (POS) va uning dizayni, umumiy komponentlar, sotuvlar, qaytarish | [niginaxon-frontend-3.md](niginaxon-frontend-3.md) | 9 | Umidjon |
| Umidjon | FE-4 | Xarajat, hisobotlar, dashboard | [umidjon-frontend-4.md](umidjon-frontend-4.md) | 4 | Niginaxon |
| Nurmuhammad To'xtayev | Dizayner | Hisobot, vitrina va landing dizayni, UI tekshiruvi | [nurmuhammad-dizayner.md](nurmuhammad-dizayner.md) | 3 | Ilyos |
| Muhammad Tovboyev | QA + landing | Test reja, keyslar, regress, landing sahifa; wireframe, ombor va mijozlar dizayni | [tovboyev-qa-landing.md](tovboyev-qa-landing.md) | 10 | Nurmuhammad (landing) |
| Ilyos Suyunov | Mentor, PM | Skelet, arxitekturani tushuntirish, do'kon egalari bilan suhbat, server, production, pilot | shu fayl, pastda | 7 | — |

**28.12 dagi taqsimot:** 14 ta taskning egasi almashdi, bir qismining muddati surildi. To'liq ro'yxat — [tasklar.csv](tasklar.csv); har kimning TZ faylida o'tgan tasklar "28.12 dagi taqsimot" belgisi bilan turadi. Dizayn tasklari (T-08, T-09, T-23, T-24) endi Figma'siz: natija — `docs/dizayn/` dagi hujjat va sxemalar.

Har taskning **qabul mezoni** TZ'da yozilgan va issue'ga ko'chirilgan. Task faqat shu ro'yxatdagi hamma band bajarilganda "Bajarildi" bo'ladi.

**Juftlik qoidasi:** juftingizning PR'larini siz ko'rasiz, u — sizning PR'laringizni. Shuning uchun uning modulini ham tushunasiz: u kasal bo'lsa yoki kechiksa, ishni siz davom ettirasiz. Bitta odamga bog'liq yo'l bo'lmasligi kerak.

## Shaxsiy sahifangiz

Har a'zoning shaxsiy branch'i bor: `jamoa/<ism>` — masalan, [`jamoa/husanjon`](https://github.com/suyunovdev/Market/tree/jamoa/husanjon). GitHub'da branch tanlagichdan (`main` yozuvi turgan tugma) o'z ismingizni tanlang: ochilgan sahifada vazifalaringiz (issue havolalari bilan), muddatlar, kim sizni kutadi, siz kimni kutasiz va birinchi qadamlar.

Ismlar: `behruzbek`, `husanjon`, `muhammadali`, `jahongir`, `dalerjon`, `majidov`, `niginaxon`, `umidjon`, `nurmuhammad`, `tovboyev`.

Bu branch'lar **faqat o'qish uchun** (ularga push qilib bo'lmaydi). Kod yozish uchun har task'ga yangi branch `main`dan ochiladi.

## AI bilan ishlash

Har a'zo uchun AI yordamchiga ko'rsatma bor: `docs/ai/<ism>.md` (masalan, `docs/ai/husanjon.md`).

1. `git switch main && git pull`
2. AI'ga (Claude Code, Cursor, Copilot, Antigravity va hokazo): "`docs/ai/<ism>.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla". Brauzerdagi chat bo'lsa — fayl matnini nusxalab yuboring.
3. AI loyiha va qoidalarni o'qiydi, sizga reja beradi, siz "ha" desangiz — ishni boshlaydi.

AI yozgan kod uchun ham **siz** javobgarsiz: review'da "nega bunday?" degan savolga o'zingiz javob bera olishingiz kerak.

---

## Birinchi kunlar (18–21 dekabr) — hamma

- [ ] GitHub taklifini qabul qilish (`github.com/suyunovdev/Market` → **Accept invitation**). Taklif kelmagan bo'lsa — GitHub login'ingizni Ilyosga yozing.
- [ ] **Repo public** — commit'dagi email hammaga ko'rinadi. GitHub → Settings → Emails → "Keep my email addresses private" ni yoqing va git'da shu sahifadagi `...@users.noreply.github.com` email'ini qo'ying: `git config --global user.email "<noreply email>"`.
- [ ] GitHub'da **2FA** (ikki bosqichli kirish) ni yoqing. Akkaunt yo'qolsa, repoga kira olmay qolasiz (F-2 da shunday bo'lgan).
- [ ] Node.js 24 LTS, Git, Docker (Docker Desktop), VS Code o'rnatish. `node -v` → `v24.x`.
- [ ] Repo'ni klon qilib, `README.md` dagi buyruqlar bilan lokalda ishga tushirish (skelet 20.12 da tayyor). Login sahifasi ochilsa — muhit tayyor.
- [ ] `arxitektura.md`, `api.md` va o'z TZ'ingizni o'qish. Tushunmagan joyni yozib qo'yish.
- [ ] T-04 uchrashuvida (arxitekturani Ilyos darsda tushuntiradi) savollarni berish.
- [ ] GitHub Issues'da o'z tasklaringiz va muddatlarini ko'rib chiqish. Real bo'lmagan muddat bo'lsa — **shu kuni** Ilyosga aytish.

## Task qanday bajariladi

1. Issue'ni o'zingizga **assign** qiling va Project board'da **Jarayonda** ustuniga o'tkazing.
2. `main`dan yangi branch: `feature/T-14-tovarlar-api` yoki `fix/T-71-qoldiq-xatosi`. **Har branch `main`dan** — boshqa birovning branch'idan emas.
3. Backend task bo'lsa, **kontrakt sanasida** kontrakt PR'i: controller + DTO + Swagger, soxta javob bilan ([api.md, 6-bo'lim](../api.md#6-kontraktni-ozgartirish-tartibi)). Frontendchi shuni kutib turmaydi, shu bilan ishlaydi.
4. Commit'lar task raqami bilan: `T-14: tovarlarni shtrix-kod bo'yicha qidirish`.
5. PR ochiladi (`Closes #<issue>` bilan), board'da **Tekshiruvda**. PR kichik bo'lsin (400 qatordan oshsa, bo'lib yuboring).
6. Review 24 soat ichida. Izohlar tuzatilgach — merge.
7. Staging'da o'zingiz tekshirib ko'ring. Hammasi ishlasa — **Bajarildi**.

**Kim kimni review qiladi:** jamoa jadvalidagi juftliklar. `backend/prisma/` — Husanjon (T-05 egasi); uning o'z sxema PR'ini Ilyos ko'radi. Backendchi yozgan frontend sahifasini (T-20, T-29, T-39, T-53) Dalerjon ham ko'radi. `.github/`, Docker fayllari — Ilyos. `docs/` — Ilyos. UI o'zgargan PR'ga skrinshot qo'shiladi, Nurmuhammad ko'rib chiqadi. Kassa ekraniga tegadigan PR — Niginaxon ham ko'radi.

**Taqiqlangan:** o'z PR'ingizni o'zingiz approve yoki merge qilish; avto-merge token va workflow'lari; `main`ga to'g'ridan-to'g'ri push; boshqa birovning PR'i ustiga PR (stacked PR); `--force` push (o'z branch'ingizda `--force-with-lease` — mumkin).

## "Bajarildi" (Definition of Done)

- [ ] TZ'dagi qabul mezonlari bajarilgan
- [ ] Kod review'dan o'tgan va `main`ga merge bo'lgan
- [ ] CI yashil: lint, typecheck, test (tenant testi bilan), build
- [ ] Staging'da ishlayapti
- [ ] Backend: endpoint Swagger'da, `api.md` yangilangan, rollar va **do'kon ajratilishi** tekshirilgan, kerakli testlar yozilgan
- [ ] Frontend: dizaynga mos; yuklanish, bo'sh va xato holatlari bor; telefon ekranida buzilmaydi (vitrina va kassa — ayniqsa); o'zbekcha matnlar, kirill yo'q
- [ ] QA tekshirgan, kritik xato yo'q

## Kim kimni kutadi

Kontrakt (stub) muddati — frontend yoki boshqa modul ishni boshlay olishi uchun shakl tayyor bo'ladigan kun. Tayyor muddati — issue'dagi muddat.

| Kim kutadi | Nimani | Kimdan | Kontrakt | Tayyor |
| --- | --- | --- | --- | --- |
| Hamma | Skelet, CI, staging (T-01) | Ilyos | — | 20.12 |
| Butun backend | Baza sxemasi T-05 | Husanjon | — | 30.12 |
| Butun backend | Pul, miqdor, raqamlash T-06 | Muhammadali | — | 23.12 |
| Butun backend | `TenantPrismaService`, guard'lar T-13 | Muhammadali | 30.12 | 04.01 |
| Dalerjon (T-07), Niginaxon (T-22), Husanjon (T-20) | UI kit T-09 | Dalerjon | qoralama 30.12 | 02.01 |
| Dalerjon (T-18) | Kirish va ro'yxatdan o'tish API T-11, T-12 | Jahongir (T-11), Muhammadali (T-12) | 30.12 | 02.01 |
| Dalerjon (T-19) | Xodimlar T-16, filiallar va sozlamalar T-17 | Jahongir | 24.12 / 25.12 | 28.12 / 29.12 |
| Husanjon (T-20) | Toifalar va tovarlar API T-14 | Husanjon | 24.12 | 29.12 |
| Niginaxon (T-21) | Kassa dizayni T-23 | Niginaxon | — | 02.01 |
| Muhammadali (T-33), Husanjon (T-59) | `CatalogService.getForSale` (T-14) | Husanjon | 26.12 | 29.12 |
| Muhammadali (T-33), Jahongir (T-35, T-47), Husanjon (T-59) | `ShiftService` (T-15) | Muhammadali | 26.12 | 30.12 |
| Niginaxon (T-21, T-37) | Sotuv API T-33 | Muhammadali | 28.12 | 09.01 |
| Niginaxon (T-30) | Smena API T-15 | Muhammadali | 26.12 | 30.12 |
| Husanjon (T-29), Jahongir (T-39) | Ombor va mijozlar dizayni T-24 | Muhammad Tovboyev | — | 05.01 |
| Muhammadali (T-33) | `StockService.apply` (T-27) | Husanjon | 31.12 | 05.01 |
| Husanjon (T-29) | Qoldiq va kirim API T-27 | Husanjon | 31.12 | 05.01 |
| Muhammadali (T-33), Jahongir (T-39), Husanjon (T-29) | Mijozlar va yetkazib beruvchilar API T-28 | Jahongir | 31.12 | 06.01 |
| Husanjon, Jahongir (limit chaqiruvlari), Dalerjon (T-36) | `PlanLimitsService` T-26 | Behruzbek | 04.01 | 08.01 |
| Niginaxon (T-38) | Chek va sotuvlar API T-34 | Muhammadali | 08.01 | 12.01 |
| Jahongir (T-53) | Qarz daftar va to'lovlar API T-35 | Jahongir | 08.01 | 12.01 |
| Muhammad Majidov (T-50) | Hisobdan chiqarish va inventarizatsiya API T-32 | Husanjon | 08.01 | 13.01 |
| Dalerjon (T-49), Umidjon (T-65, T-66) | Hisobot, dashboard, super-admin dizayni T-40 | Nurmuhammad | — | 09.01 |
| Dalerjon (T-49) | Super-admin API T-43 | Behruzbek | 12.01 | 15.01 |
| Behruzbek (T-57) | Telegram botlar tokeni T-42 | Ilyos | — | 15.01 |
| Niginaxon (T-52) | Qaytarish API T-46 | Muhammadali | 14.01 | 17.01 |
| Umidjon (T-54) | Xarajatlar API T-47 | Jahongir | 14.01 | 16.01 |
| Muhammad Majidov (T-51) | Rasm, import T-44, ko'chirish T-45 | Husanjon | 14.01 / 15.01 | 17.01 / 19.01 |
| Muhammad Majidov (T-63), Muhammad Tovboyev (T-68) | Vitrina va landing dizayni T-55 | Nurmuhammad | — | 16.01 |
| Umidjon (T-65) | Hisobotlar API T-48 | Jahongir | 15.01 | 20.01 |
| Husanjon (T-59) | `NotificationsService`, `verifyInitData` (T-57) | Behruzbek | 19.01 | 24.01 |
| Husanjon (T-59) | `SalesService.createFromOrder` (T-60) | Muhammadali | 21.01 | 24.01 |
| Muhammad Majidov (T-63) | Vitrina API T-58, buyurtma API T-59 | Husanjon | 19.01 | 22.01 / 24.01 |
| Dalerjon (T-62), Niginaxon (T-64) | Buyurtmalar API T-59, topshirish T-60 | Husanjon, Muhammadali | 19.01 / 21.01 | 24.01 |
| Umidjon (T-66) | Dashboard API T-61 | Jahongir | 21.01 | 23.01 |
| Muhammad Tovboyev (testlar) | Staging'da tayyor modul | hamma | — | har seshanba (demodan bir kun oldin) |

Agar sizni kutayotgan odam bo'lsa va siz kechiksangiz — **muddatdan oldin** guruhga yozing, muddat o'tgandan keyin emas.

## Haftalik demo (har chorshanba, darsda, staging'da)

| Sana | Nimani ko'rsatamiz |
| --- | --- |
| 23.12 | Hujjatlar, baza sxemasi, wireframe'lar, ishlab turgan skelet, CI, test reja |
| 30.12 — **Demo №1** | Yangi do'kon ro'yxatdan o'tadi; rollar bilan kirish va rolga qarab menyu; xodim va filial qo'shish; toifa va tovar (shtrix-kod bilan); ikki do'kon bir-birini ko'rmaydi |
| 06.01 | (Yangi yil haftasi, yengil) Kirim, qoldiq, harakatlar tarixi; smenani ochish va yopish |
| 13.01 — **Demo №2** | Kassa: skaner bilan sotuv, aralash to'lov, qarzga sotuv, chegirma, chek chop etish, sotuvlar tarixi |
| 20.01 | Qaytarish, qarz daftar va qarz to'lovi, xarajatlar, inventarizatsiya, tovar rasmi va Excel import, super-admin paneli |
| 27.01 — **Demo №3** | Xaridor vitrinadan yoki Telegram'dan buyurtma beradi → xodimga Telegram xabari → tasdiqlash → kassada topshirish; hisobotlar va dashboard; landing. **Feature freeze** — shundan keyin faqat xato tuzatiladi |
| 03.02 — **Yakuniy** | Pilot natijasi, production, topshirish |

## Ilyosning tasklari (mentor)

| ID | Task | Muddat | Natija |
| --- | --- | --- | --- |
| T-01 | Skelet, CI va staging | 20.12 | Repo'da ishlaydigan backend va frontend skeleti (login, sessiya, rollar guard'i, xato formati, Swagger), CI (lint, typecheck, test, build), `main` → staging avtomatik deploy, alohida staging bazasi, `README.md` da ishga tushirish buyruqlari |
| T-02 | Do'kon egalari bilan suhbat | 22.12 | 2–3 ta do'kon egasidan `arxitektura.md` 13.1 savollariga javob; natija `arxitektura.md` ga PR |
| T-03 | MVP doirasi, rollar va tariflarni tasdiqlash | 23.12 | 7.2 (tariflar) va 9-bo'lim (rollar) tasdiqlangan yoki tuzatilgan |
| T-04 | Arxitekturani jamoaga tushuntirish | darsda | Arxitektura va multi-tenant qoidasi jamoaga tushuntirilgan; har a'zo o'z moduli yoki sahifasini va birinchi bog'liqligini ayta oladi (28.12 da Behruzbekdan o'tdi) |
| T-42 | Domen, Telegram botlar va production server | 15.01 | Domen, staging va production uchun ikki bot (token — faqat serverda), O'zbekistondagi production server |
| T-79 | Production'ga chiqarish | 01.02 | Production'da ishlaydi, backup sozlangan va tiklab ko'rilgan, super-admin yaratilgan |
| T-80 | Pilot do'kon va yakuniy demo | 03.02 | Kamida bitta haqiqiy do'kon bir kun ishlagan; natija va xatolar ro'yxati; yakuniy demo |

## Kundalik qoidalar

- **Standup** (15 daqiqa, dars boshida yoki guruhda yozma): kecha nima qildim, bugun nima qilaman, nima to'sqinlik qilyapti.
- **2 soat qoidasi:** bir muammoda 2 soatdan ortiq qotib qolsangiz — guruhga yozing: nima qilmoqchi edingiz, nima qildingiz, qanday xato chiqdi (matni yoki skrinshoti bilan).
- **Haqiqiy do'kon va mijoz ma'lumoti** lokal va staging'da yo'q. Skrinshot va demolarda ham faqat soxta ma'lumot.
- **Parol va tokenlar** repoga, chatga, skrinshotga, test skriptiga tushmaydi. `.env` — faqat o'z kompyuteringizda. Staging parolini kimdir guruhga yozib yuborsa — darhol Ilyosga ayting, parol almashtiriladi.
- **Repo ochiq:** kod, commit, issue, PR va skrinshotlarni hamma ko'radi. Sir push qilinib qolsa — darhol Ilyosga ayting: sirni almashtirish kerak, commit'ni o'chirish yetmaydi ([arxitektura.md, 10.6](../arxitektura.md#106-ochiq-public-repo-qoidalari)).
- **AI yordamchi** ishlatsangiz, yozilgan kodni tushunib, o'zingiz javob bera oladigan holatda PR qiling.
