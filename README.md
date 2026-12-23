# Behruzbek Habibulaev — Backend-1 (backend yetakchisi)

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/behruzbek`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Backend-1 (backend yetakchisi) |
| **Nima qilasiz** | Baza sxemasi, kirish va ro'yxatdan o'tish, do'konlarni bir-biridan ajratish, tariflar, super-admin, Telegram bot |
| **Sizning papkalaringiz** | `backend/prisma/`, `auth/`, `audit/`, `plans/`, `admin/`, `telegram/` |
| **GitHub** | [`ZIA12345x`](https://github.com/ZIA12345x) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Husanjon — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/behruzbek-backend-1.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/behruzbek-backend-1.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/behruzbek.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/behruzbek.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [9 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Abehruzbek) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-04](https://github.com/suyunovdev/Market/issues/4) | Arxitekturani jamoaga tushuntirish | — | **21.12** | H1 · 23.12 |
| [T-05](https://github.com/suyunovdev/Market/issues/5) | Baza sxemasi, migratsiya va seed | — | **23.12** | H1 · 23.12 |
| [T-11](https://github.com/suyunovdev/Market/issues/11) | Kirish va sessiyalar (telefon bilan) | 24.12 | **26.12** | Demo №1 · 30.12 |
| [T-12](https://github.com/suyunovdev/Market/issues/12) | Ro'yxatdan o'tish: yangi do'kon | 24.12 | **28.12** | Demo №1 · 30.12 |
| [T-13](https://github.com/suyunovdev/Market/issues/13) | Do'konlarni ajratish, rollar va filial ruxsati | 24.12 | **30.12** | Demo №1 · 30.12 |
| [T-26](https://github.com/suyunovdev/Market/issues/26) | Tariflar va limitlar | 04.01 | **08.01** | Yangi yil · 06.01 |
| [T-43](https://github.com/suyunovdev/Market/issues/43) | Super-admin API | 12.01 | **15.01** | H4 · 20.01 |
| [T-57](https://github.com/suyunovdev/Market/issues/57) | Telegram bot | 19.01 | **24.01** | Demo №3 · 27.01 |
| [T-70](https://github.com/suyunovdev/Market/issues/70) | Xatolarni tuzatish: auth, tenant, tarif, bot | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Hamma |
| [T-05](https://github.com/suyunovdev/Market/issues/5) Baza sxemasi, migratsiya va seed | Butun backend |
| [T-11](https://github.com/suyunovdev/Market/issues/11) Kirish va sessiyalar (telefon bilan) | Dalerjon (T-18) |
| [T-12](https://github.com/suyunovdev/Market/issues/12) Ro'yxatdan o'tish: yangi do'kon | Dalerjon (T-18) |
| [T-13](https://github.com/suyunovdev/Market/issues/13) Do'konlarni ajratish, rollar va filial ruxsati | Butun backend |
| [T-26](https://github.com/suyunovdev/Market/issues/26) Tariflar va limitlar | Dalerjon (T-36), Behruzbek (T-43) |
| [T-43](https://github.com/suyunovdev/Market/issues/43) Super-admin API | Dalerjon (T-49) |
| [T-57](https://github.com/suyunovdev/Market/issues/57) Telegram bot | Muhammad Majidov (T-63), Dalerjon (T-62), Husanjon (T-59) |
| [T-70](https://github.com/suyunovdev/Market/issues/70) Xatolarni tuzatish: auth, tenant, tarif, bot | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-03](https://github.com/suyunovdev/Market/issues/3) MVP doirasi, rollar va tariflarni tasdiqlash | Ilyos | tayyor **23.12** | T-26 |
| [T-06](https://github.com/suyunovdev/Market/issues/6) Pul, miqdor va raqamlash utilitlari | Muhammadali | tayyor **23.12** | — |
| [T-42](https://github.com/suyunovdev/Market/issues/42) Domen, Telegram botlar va production server | Ilyos | tayyor **15.01** | T-57 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (avval login'ingizni Ilyosga yozing)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/behruzbek-backend-1.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] 21.12 dagi darsda (T-04, Behruzbek arxitekturani tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-04 — Arxitekturani jamoaga tushuntirish** (muddat 21.12). Issue'ni ([T-04](https://github.com/suyunovdev/Market/issues/4)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/behruzbek.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
