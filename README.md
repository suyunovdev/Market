# Nurmuhammad To'xtayev — Dizayner

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/nurmuhammad`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Dizayner |
| **Nima qilasiz** | Wireframe va oqimlar, dizayn tokenlari va UI kit, kassa, ombor, hisobot, vitrina va landing dizayni |
| **Sizning papkalaringiz** | Figma ("Market — UI kit"), `docs/dizayn/` |
| **GitHub** | **hali yo'q** — GitHub login'ingizni Ilyosga yozing, taklif yuboriladi |
| **Review juftingiz** | Ilyos — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/nurmuhammad-dizayner.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/nurmuhammad-dizayner.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/nurmuhammad.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/nurmuhammad.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [7 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Anurmuhammad) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-08](https://github.com/suyunovdev/Market/issues/8) | Wireframe'lar va asosiy oqimlar | — | **23.12** | H1 · 23.12 |
| [T-09](https://github.com/suyunovdev/Market/issues/9) | Dizayn tokenlari va UI kit | qoralama 23.12 | **26.12** | H1 · 23.12 |
| [T-23](https://github.com/suyunovdev/Market/issues/23) | Kassa va chek dizayni | — | **28.12** | Demo №1 · 30.12 |
| [T-24](https://github.com/suyunovdev/Market/issues/24) | Ombor, kirim va mijozlar ekranlari dizayni | — | **30.12** | Demo №1 · 30.12 |
| [T-40](https://github.com/suyunovdev/Market/issues/40) | Hisobotlar, dashboard va super-admin dizayni | — | **09.01** | Demo №2 · 13.01 |
| [T-55](https://github.com/suyunovdev/Market/issues/55) | Vitrina, Mini App va landing dizayni | — | **16.01** | H4 · 20.01 |
| [T-67](https://github.com/suyunovdev/Market/issues/67) | UI tekshiruvi va matnlar | — | **27.01** | Demo №3 · 27.01 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Butun frontend |
| [T-09](https://github.com/suyunovdev/Market/issues/9) Dizayn tokenlari va UI kit | Dalerjon (T-07), Umidjon (T-22), Muhammad Majidov (T-20) |
| [T-23](https://github.com/suyunovdev/Market/issues/23) Kassa va chek dizayni | Niginaxon (T-21, T-38) |
| [T-24](https://github.com/suyunovdev/Market/issues/24) Ombor, kirim va mijozlar ekranlari dizayni | Muhammad Majidov (T-29), Umidjon (T-39) |
| [T-40](https://github.com/suyunovdev/Market/issues/40) Hisobotlar, dashboard va super-admin dizayni | Dalerjon (T-49), Umidjon (T-65, T-66) |
| [T-55](https://github.com/suyunovdev/Market/issues/55) Vitrina, Mini App va landing dizayni | Muhammad Majidov (T-63), Muhammad Tovboyev (T-68) |
| [T-67](https://github.com/suyunovdev/Market/issues/67) UI tekshiruvi va matnlar | Frontend (H6 tuzatishlari) |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Behruzbek | tayyor **21.12** | — |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (avval login'ingizni Ilyosga yozing)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/nurmuhammad-dizayner.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] 21.12 dagi darsda (T-04, Behruzbek arxitekturani tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-08 — Wireframe'lar va asosiy oqimlar** (muddat 23.12). Issue'ni ([T-08](https://github.com/suyunovdev/Market/issues/8)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/nurmuhammad.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
