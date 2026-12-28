# Muhammadali Axmadov — Backend-3

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/muhammadali`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Backend-3 |
| **Nima qilasiz** | Pul va miqdor utilitlari, kassa smenasi, sotuv, chek, qaytarish; ro'yxatdan o'tish, do'konlarni bir-biridan ajratish |
| **Sizning papkalaringiz** | `backend/src/shifts/`, `sales/`, `common/money.ts`, `quantity.ts`, `counters.ts`; `auth/` (ro'yxatdan o'tish), `audit/`, `common/guards/`, `src/prisma/` |
| **GitHub** | [`muhammadaliahmadov30-sketch`](https://github.com/muhammadaliahmadov30-sketch) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Jahongir — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/muhammadali-backend-3.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/muhammadali-backend-3.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/muhammadali.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/muhammadali.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [9 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Amuhammadali) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

> **28.12 dagi taqsimot:** sizga T-12 (ro'yxatdan o'tish, 02.01) va T-13 (do'konlarni ajratish, rollar va filial ruxsati, 04.01) qo'shildi. Har task tafsiloti — issue'ning o'zida.

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-06](https://github.com/suyunovdev/Market/issues/6) | Pul, miqdor va raqamlash utilitlari | — | **23.12** | H1 · 23.12 |
| [T-12](https://github.com/suyunovdev/Market/issues/12) | Ro'yxatdan o'tish: yangi do'kon | 30.12 | **02.01** | Yangi yil · 06.01 |
| [T-13](https://github.com/suyunovdev/Market/issues/13) | Do'konlarni ajratish, rollar va filial ruxsati | 30.12 | **04.01** | Yangi yil · 06.01 |
| [T-15](https://github.com/suyunovdev/Market/issues/15) | Smena API | 26.12 | **30.12** | Demo №1 · 30.12 |
| [T-33](https://github.com/suyunovdev/Market/issues/33) | Sotuv API | 28.12 | **09.01** | Demo №2 · 13.01 |
| [T-34](https://github.com/suyunovdev/Market/issues/34) | Chek va sotuvlar ro'yxati API | 08.01 | **12.01** | Demo №2 · 13.01 |
| [T-46](https://github.com/suyunovdev/Market/issues/46) | Qaytarish API | 14.01 | **17.01** | H4 · 20.01 |
| [T-60](https://github.com/suyunovdev/Market/issues/60) | Buyurtmani sotuvga aylantirish va smena hisoboti | 21.01 | **24.01** | Demo №3 · 27.01 |
| [T-72](https://github.com/suyunovdev/Market/issues/72) | Xatolarni tuzatish: smena, sotuv, qaytarish | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-06](https://github.com/suyunovdev/Market/issues/6) Pul, miqdor va raqamlash utilitlari | Butun backend |
| [T-12](https://github.com/suyunovdev/Market/issues/12) Ro'yxatdan o'tish: yangi do'kon | Dalerjon (T-18) |
| [T-13](https://github.com/suyunovdev/Market/issues/13) Do'konlarni ajratish, rollar va filial ruxsati | Butun backend |
| [T-15](https://github.com/suyunovdev/Market/issues/15) Smena API | Niginaxon (T-30), Jahongir (T-35, T-47), Husanjon (T-59) |
| [T-33](https://github.com/suyunovdev/Market/issues/33) Sotuv API | Niginaxon (T-37) |
| [T-34](https://github.com/suyunovdev/Market/issues/34) Chek va sotuvlar ro'yxati API | Niginaxon (T-38) |
| [T-46](https://github.com/suyunovdev/Market/issues/46) Qaytarish API | Niginaxon (T-52) |
| [T-60](https://github.com/suyunovdev/Market/issues/60) Buyurtmani sotuvga aylantirish va smena hisoboti | Husanjon (T-59), Niginaxon (T-64) |
| [T-72](https://github.com/suyunovdev/Market/issues/72) Xatolarni tuzatish: smena, sotuv, qaytarish | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Ilyos | tayyor **21.12** | — |
| [T-05](https://github.com/suyunovdev/Market/issues/5) Baza sxemasi, migratsiya va seed | Husanjon | tayyor **30.12** | — |
| [T-14](https://github.com/suyunovdev/Market/issues/14) Toifalar va tovarlar API | Husanjon | kontrakt 24.12, tayyor **29.12** | T-33 |
| [T-27](https://github.com/suyunovdev/Market/issues/27) Qoldiq, harakatlar va kirim API | Husanjon | kontrakt 31.12, tayyor **05.01** | T-33 |
| [T-28](https://github.com/suyunovdev/Market/issues/28) Mijozlar va yetkazib beruvchilar API | Jahongir | kontrakt 31.12, tayyor **06.01** | T-33 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (bajarilgan ✓)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/muhammadali-backend-3.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] Darsda (T-04, arxitekturani Ilyos tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-06 — Pul, miqdor va raqamlash utilitlari** (muddat 23.12). Issue'ni ([T-06](https://github.com/suyunovdev/Market/issues/6)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/muhammadali.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
