# Husanjon Isomiddinov — Backend-2

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/husanjon`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Backend-2 |
| **Nima qilasiz** | Tovar katalogi, ombor (qoldiq, kirim, inventarizatsiya, ko'chirish), onlayn buyurtmalar |
| **Sizning papkalaringiz** | `backend/src/catalog/`, `stock/`, `orders/` |
| **GitHub** | [`storayeva117-creator`](https://github.com/storayeva117-creator) — taklif yuborilgan, **Accept invitation** ni bosing |
| **Review juftingiz** | Behruzbek — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/husanjon-backend-2.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/husanjon-backend-2.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/husanjon.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/husanjon.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [8 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Ahusanjon) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-14](https://github.com/suyunovdev/Market/issues/14) | Toifalar va tovarlar API | 24.12 | **29.12** | Demo №1 · 30.12 |
| [T-27](https://github.com/suyunovdev/Market/issues/27) | Qoldiq, harakatlar va kirim API | 31.12 | **05.01** | Yangi yil · 06.01 |
| [T-32](https://github.com/suyunovdev/Market/issues/32) | Hisobdan chiqarish va inventarizatsiya API | 08.01 | **13.01** | Demo №2 · 13.01 |
| [T-44](https://github.com/suyunovdev/Market/issues/44) | Tovar rasmi va Excel import API | 14.01 | **17.01** | H4 · 20.01 |
| [T-45](https://github.com/suyunovdev/Market/issues/45) | Filiallararo ko'chirish API (past ustuvorlik) | 15.01 | **19.01** | H4 · 20.01 |
| [T-58](https://github.com/suyunovdev/Market/issues/58) | Vitrina ochiq API | 19.01 | **22.01** | Demo №3 · 27.01 |
| [T-59](https://github.com/suyunovdev/Market/issues/59) | Onlayn buyurtmalar API | 19.01 | **24.01** | Demo №3 · 27.01 |
| [T-71](https://github.com/suyunovdev/Market/issues/71) | Xatolarni tuzatish: katalog, ombor, buyurtma | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-14](https://github.com/suyunovdev/Market/issues/14) Toifalar va tovarlar API | Muhammad Majidov (T-20), Muhammadali (T-33) |
| [T-27](https://github.com/suyunovdev/Market/issues/27) Qoldiq, harakatlar va kirim API | Muhammad Majidov (T-29), Muhammadali (T-33) |
| [T-32](https://github.com/suyunovdev/Market/issues/32) Hisobdan chiqarish va inventarizatsiya API | Muhammad Majidov (T-50) |
| [T-44](https://github.com/suyunovdev/Market/issues/44) Tovar rasmi va Excel import API | Muhammad Majidov (T-51, T-63) |
| [T-45](https://github.com/suyunovdev/Market/issues/45) Filiallararo ko'chirish API (past ustuvorlik) | Muhammad Majidov (T-51) |
| [T-58](https://github.com/suyunovdev/Market/issues/58) Vitrina ochiq API | Muhammad Majidov (T-63) |
| [T-59](https://github.com/suyunovdev/Market/issues/59) Onlayn buyurtmalar API | Dalerjon (T-62), Muhammad Majidov (T-63), Niginaxon (T-64) |
| [T-71](https://github.com/suyunovdev/Market/issues/71) Xatolarni tuzatish: katalog, ombor, buyurtma | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Behruzbek | tayyor **21.12** | — |
| [T-05](https://github.com/suyunovdev/Market/issues/5) Baza sxemasi, migratsiya va seed | Behruzbek | tayyor **23.12** | — |
| [T-06](https://github.com/suyunovdev/Market/issues/6) Pul, miqdor va raqamlash utilitlari | Muhammadali | tayyor **23.12** | — |
| [T-13](https://github.com/suyunovdev/Market/issues/13) Do'konlarni ajratish, rollar va filial ruxsati | Behruzbek | kontrakt 24.12, tayyor **30.12** | — |
| [T-15](https://github.com/suyunovdev/Market/issues/15) Smena API | Muhammadali | kontrakt 26.12, tayyor **30.12** | T-59 |
| [T-28](https://github.com/suyunovdev/Market/issues/28) Mijozlar va yetkazib beruvchilar API | Jahongir | kontrakt 31.12, tayyor **06.01** | T-59 |
| [T-57](https://github.com/suyunovdev/Market/issues/57) Telegram bot | Behruzbek | kontrakt 19.01, tayyor **24.01** | T-59 |
| [T-60](https://github.com/suyunovdev/Market/issues/60) Buyurtmani sotuvga aylantirish va smena hisoboti | Muhammadali | kontrakt 21.01, tayyor **24.01** | T-59 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish ([github.com/suyunovdev/Market](https://github.com/suyunovdev/Market))
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/husanjon-backend-2.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] 21.12 dagi darsda (T-04, Behruzbek arxitekturani tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-14 — Toifalar va tovarlar API** (muddat 29.12). Issue'ni ([T-14](https://github.com/suyunovdev/Market/issues/14)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/husanjon.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

## Haftalik demo (chorshanba, darsda)

| Sana | Nima ko'rsatiladi |
| --- | --- |
| 23.12 | Hujjatlar, baza sxemasi, wireframe'lar, skelet, test reja |
| 30.12 — Demo №1 | Do'kon ochish, rollar bilan kirish, xodim, filial, tovar |
| 06.01 | Kirim, qoldiq, smena |
| 13.01 — Demo №2 | Kassa: skaner, to'lov, qarzga, chek |
| 20.01 | Qaytarish, qarz daftar, xarajat, inventarizatsiya, super-admin |
| 27.01 — Demo №3 | Onlayn vitrina va Telegram buyurtma, hisobotlar, dashboard, landing. Feature freeze |
| 03.02 — Yakuniy | Pilot va topshirish |

## Eng muhim qoidalar

1. `main`ga faqat PR orqali; o'z PR'ingizni o'zingiz merge qilmaysiz.
2. Repo **public**: parol, token, `.env` va haqiqiy ma'lumot hech qachon repoga, chatga va skrinshotga tushmaydi.
3. 2 soatdan ko'p qotib qolsangiz — guruhga yozing (nima qilmoqchi edingiz, nima qildingiz, qanday xato).
4. AI yozgan kod uchun ham siz javobgarsiz — review'da "nega bunday?" degan savolga o'zingiz javob bera olishingiz kerak.

Savol bo'lsa — F-18 guruhida yoki Ilyosga.
