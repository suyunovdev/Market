# Muhammad Tovboyev — QA va landing

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/tovboyev`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | QA va landing |
| **Nima qilasiz** | Test reja va test keyslari, har seshanba staging'da tekshiruv, xatolar ro'yxati, landing sahifa; wireframe va oqimlar, ombor va mijozlar ekranlari dizayni |
| **Sizning papkalaringiz** | `docs/qa/`, `landing/`, `docs/dizayn/` |
| **GitHub** | [`mtovboyev18-beep`](https://github.com/mtovboyev18-beep) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Nurmuhammad (landing) — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/tovboyev-qa-landing.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/tovboyev-qa-landing.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/tovboyev.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/tovboyev.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [10 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Atovboyev) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

> **28.12 dagi taqsimot:** sizga T-08 (wireframe'lar va oqimlar, 04.01 — butun frontend kutyapti) va T-24 (ombor, kirim va mijozlar ekranlari dizayni, 05.01) qo'shildi. Figma shart emas — sxemalar `docs/dizayn/` da. Har task tafsiloti — issue'ning o'zida.

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-08](https://github.com/suyunovdev/Market/issues/8) | Wireframe'lar va asosiy oqimlar | — | **04.01** | Yangi yil · 06.01 |
| [T-10](https://github.com/suyunovdev/Market/issues/10) | Test reja va QA tartibi | — | **23.12** | H1 · 23.12 |
| [T-24](https://github.com/suyunovdev/Market/issues/24) | Ombor, kirim va mijozlar ekranlari dizayni | — | **05.01** | Yangi yil · 06.01 |
| [T-25](https://github.com/suyunovdev/Market/issues/25) | Demo №1 keyslari va regress | — | **29.12** | Demo №1 · 30.12 |
| [T-31](https://github.com/suyunovdev/Market/issues/31) | Ombor va kirim keyslari | — | **06.01** | Yangi yil · 06.01 |
| [T-41](https://github.com/suyunovdev/Market/issues/41) | Kassa keyslari va Demo №2 regress | — | **12.01** | Demo №2 · 13.01 |
| [T-56](https://github.com/suyunovdev/Market/issues/56) | Qarz, ombor va hisobot keyslari | — | **19.01** | H4 · 20.01 |
| [T-68](https://github.com/suyunovdev/Market/issues/68) | Landing sahifa | — | **22.01** | Demo №3 · 27.01 |
| [T-69](https://github.com/suyunovdev/Market/issues/69) | Vitrina, buyurtma va Telegram keyslari | — | **26.01** | Demo №3 · 27.01 |
| [T-78](https://github.com/suyunovdev/Market/issues/78) | To'liq regress va pilot cheklisti | — | **01.02** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Butun frontend |
| [T-24](https://github.com/suyunovdev/Market/issues/24) Ombor, kirim va mijozlar ekranlari dizayni | Husanjon (T-29), Jahongir (T-39) |
| [T-25](https://github.com/suyunovdev/Market/issues/25) Demo №1 keyslari va regress | Demo №1 |
| [T-41](https://github.com/suyunovdev/Market/issues/41) Kassa keyslari va Demo №2 regress | Demo №2 |
| [T-56](https://github.com/suyunovdev/Market/issues/56) Qarz, ombor va hisobot keyslari | Demo 20.01 |
| [T-68](https://github.com/suyunovdev/Market/issues/68) Landing sahifa | Demo №3 |
| [T-69](https://github.com/suyunovdev/Market/issues/69) Vitrina, buyurtma va Telegram keyslari | Demo №3 |
| [T-78](https://github.com/suyunovdev/Market/issues/78) To'liq regress va pilot cheklisti | Ilyos (T-79) |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Ilyos | tayyor **21.12** | — |
| [T-55](https://github.com/suyunovdev/Market/issues/55) Vitrina, Mini App va landing dizayni | Nurmuhammad | tayyor **16.01** | T-68 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (bajarilgan ✓)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/tovboyev-qa-landing.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] Darsda (T-04, arxitekturani Ilyos tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-10 — Test reja va QA tartibi** (muddat 23.12). Issue'ni ([T-10](https://github.com/suyunovdev/Market/issues/10)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/tovboyev.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
