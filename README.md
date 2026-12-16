# Umidjon — Frontend-4

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/umidjon`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Frontend-4 |
| **Nima qilasiz** | Umumiy komponentlar, mijozlar va qarz daftar, yetkazib beruvchilar, xarajatlar, hisobotlar, dashboard |
| **Sizning papkalaringiz** | `frontend/src/components/`, `lib/format.ts`, `pages/customers/`, `suppliers/`, `expenses/`, `reports/`, `dashboard/` |
| **GitHub** | [`ufayzimurodov`](https://github.com/ufayzimurodov) — taklif yuborilgan, **Accept invitation** ni bosing |
| **Review juftingiz** | Niginaxon — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/umidjon-frontend-4.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/umidjon-frontend-4.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/umidjon.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/umidjon.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [7 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Aumidjon) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-22](https://github.com/suyunovdev/Market/issues/22) | Umumiy komponentlar | — | **28.12** | Demo №1 · 30.12 |
| [T-39](https://github.com/suyunovdev/Market/issues/39) | Mijozlar va yetkazib beruvchilar sahifalari | — | **08.01** | Demo №2 · 13.01 |
| [T-53](https://github.com/suyunovdev/Market/issues/53) | Mijoz kartasi: qarz daftar va to'lov | — | **14.01** | H4 · 20.01 |
| [T-54](https://github.com/suyunovdev/Market/issues/54) | Xarajatlar sahifasi | — | **17.01** | H4 · 20.01 |
| [T-65](https://github.com/suyunovdev/Market/issues/65) | Hisobotlar sahifasi | — | **22.01** | Demo №3 · 27.01 |
| [T-66](https://github.com/suyunovdev/Market/issues/66) | Dashboard | — | **26.01** | Demo №3 · 27.01 |
| [T-77](https://github.com/suyunovdev/Market/issues/77) | Xatolarni tuzatish: mijoz, xarajat, hisobot, dashboard | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-22](https://github.com/suyunovdev/Market/issues/22) Umumiy komponentlar | Butun frontend |
| [T-39](https://github.com/suyunovdev/Market/issues/39) Mijozlar va yetkazib beruvchilar sahifalari | Niginaxon (T-37) |
| [T-53](https://github.com/suyunovdev/Market/issues/53) Mijoz kartasi: qarz daftar va to'lov | Demo 20.01 |
| [T-54](https://github.com/suyunovdev/Market/issues/54) Xarajatlar sahifasi | Demo 20.01 |
| [T-65](https://github.com/suyunovdev/Market/issues/65) Hisobotlar sahifasi | Demo №3 |
| [T-66](https://github.com/suyunovdev/Market/issues/66) Dashboard | Demo №3 |
| [T-77](https://github.com/suyunovdev/Market/issues/77) Xatolarni tuzatish: mijoz, xarajat, hisobot, dashboard | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Behruzbek | tayyor **21.12** | — |
| [T-07](https://github.com/suyunovdev/Market/issues/7) Frontend skeleti: tema, menyu, rol himoyasi | Dalerjon | tayyor **23.12** | — |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Nurmuhammad | tayyor **23.12** | — |
| [T-09](https://github.com/suyunovdev/Market/issues/9) Dizayn tokenlari va UI kit | Nurmuhammad | kontrakt qoralama 23.12, tayyor **26.12** | T-22 |
| [T-24](https://github.com/suyunovdev/Market/issues/24) Ombor, kirim va mijozlar ekranlari dizayni | Nurmuhammad | tayyor **30.12** | T-39 |
| [T-28](https://github.com/suyunovdev/Market/issues/28) Mijozlar va yetkazib beruvchilar API | Jahongir | kontrakt 31.12, tayyor **06.01** | T-39 |
| [T-35](https://github.com/suyunovdev/Market/issues/35) Qarz daftar va to'lovlar API | Jahongir | kontrakt 08.01, tayyor **12.01** | T-53 |
| [T-40](https://github.com/suyunovdev/Market/issues/40) Hisobotlar, dashboard va super-admin dizayni | Nurmuhammad | tayyor **09.01** | T-65, T-66 |
| [T-47](https://github.com/suyunovdev/Market/issues/47) Xarajatlar API | Jahongir | kontrakt 14.01, tayyor **16.01** | T-54 |
| [T-48](https://github.com/suyunovdev/Market/issues/48) Hisobotlar API | Jahongir | kontrakt 15.01, tayyor **20.01** | T-65 |
| [T-61](https://github.com/suyunovdev/Market/issues/61) Dashboard API | Jahongir | kontrakt 21.01, tayyor **23.01** | T-66 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish ([github.com/suyunovdev/Market](https://github.com/suyunovdev/Market))
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/umidjon-frontend-4.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] 21.12 dagi darsda (T-04, Behruzbek arxitekturani tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-22 — Umumiy komponentlar** (muddat 28.12). Issue'ni ([T-22](https://github.com/suyunovdev/Market/issues/22)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/umidjon.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
