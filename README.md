# Niginaxon Shomurodova — Frontend-3

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/niginaxon`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Frontend-3 |
| **Nima qilasiz** | Kassa ekrani (POS): smena, skaner bilan sotuv, to'lov, chek, sotuvlar tarixi, qaytarish; umumiy komponentlar; kassa va chek dizayni |
| **Sizning papkalaringiz** | `frontend/src/pages/pos/`, `pages/sales/`, `features/receipt/`, `features/scanner/`; `components/`, `lib/format.ts`; `docs/dizayn/t23-kassa.md` |
| **GitHub** | [`niginashomurodova`](https://github.com/niginashomurodova) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Umidjon — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/niginaxon-frontend-3.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/niginaxon-frontend-3.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/niginaxon.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/niginaxon.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [9 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Aniginaxon) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

> **28.12 dagi taqsimot:** sizga T-22 (umumiy komponentlar, 02.01 — butun frontend kutyapti) va T-23 (kassa va chek dizayni, 02.01) qo'shildi. Dizayn uchun Figma shart emas — natija `docs/dizayn/t23-kassa.md` da. Har task tafsiloti — issue'ning o'zida.

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-21](https://github.com/suyunovdev/Market/issues/21) | Kassa ekrani prototipi (soxta ma'lumot bilan) | — | **30.12** | Demo №1 · 30.12 |
| [T-22](https://github.com/suyunovdev/Market/issues/22) | Umumiy komponentlar | — | **02.01** | Yangi yil · 06.01 |
| [T-23](https://github.com/suyunovdev/Market/issues/23) | Kassa va chek dizayni | — | **02.01** | Yangi yil · 06.01 |
| [T-30](https://github.com/suyunovdev/Market/issues/30) | Smena ekranlari | — | **06.01** | Yangi yil · 06.01 |
| [T-37](https://github.com/suyunovdev/Market/issues/37) | Kassa: sotuv, to'lov oynasi va skaner | — | **12.01** | Demo №2 · 13.01 |
| [T-38](https://github.com/suyunovdev/Market/issues/38) | Chek chop etish va sotuvlar tarixi | — | **13.01** | Demo №2 · 13.01 |
| [T-52](https://github.com/suyunovdev/Market/issues/52) | Qaytarish ekrani | — | **20.01** | H4 · 20.01 |
| [T-64](https://github.com/suyunovdev/Market/issues/64) | Kassada buyurtmani topshirish va smena hisoboti | — | **27.01** | Demo №3 · 27.01 |
| [T-76](https://github.com/suyunovdev/Market/issues/76) | Xatolarni tuzatish: kassa ekrani | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-21](https://github.com/suyunovdev/Market/issues/21) Kassa ekrani prototipi (soxta ma'lumot bilan) | Niginaxon (T-37) |
| [T-22](https://github.com/suyunovdev/Market/issues/22) Umumiy komponentlar | Butun frontend |
| [T-23](https://github.com/suyunovdev/Market/issues/23) Kassa va chek dizayni | Niginaxon (T-21, T-38) |
| [T-37](https://github.com/suyunovdev/Market/issues/37) Kassa: sotuv, to'lov oynasi va skaner | Demo №2 |
| [T-38](https://github.com/suyunovdev/Market/issues/38) Chek chop etish va sotuvlar tarixi | Demo №2 |
| [T-52](https://github.com/suyunovdev/Market/issues/52) Qaytarish ekrani | Demo 20.01 |
| [T-64](https://github.com/suyunovdev/Market/issues/64) Kassada buyurtmani topshirish va smena hisoboti | Demo №3 |
| [T-76](https://github.com/suyunovdev/Market/issues/76) Xatolarni tuzatish: kassa ekrani | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Ilyos | tayyor **21.12** | — |
| [T-07](https://github.com/suyunovdev/Market/issues/7) Frontend skeleti: tema, menyu, rol himoyasi | Dalerjon | tayyor **23.12** | — |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Muhammad Tovboyev | tayyor **04.01** | — |
| [T-09](https://github.com/suyunovdev/Market/issues/9) Dizayn tokenlari va UI kit | Dalerjon | kontrakt qoralama 30.12, tayyor **02.01** | T-22 |
| [T-15](https://github.com/suyunovdev/Market/issues/15) Smena API | Muhammadali | kontrakt 26.12, tayyor **30.12** | T-30 |
| [T-33](https://github.com/suyunovdev/Market/issues/33) Sotuv API | Muhammadali | kontrakt 28.12, tayyor **09.01** | T-37 |
| [T-34](https://github.com/suyunovdev/Market/issues/34) Chek va sotuvlar ro'yxati API | Muhammadali | kontrakt 08.01, tayyor **12.01** | T-38 |
| [T-39](https://github.com/suyunovdev/Market/issues/39) Mijozlar va yetkazib beruvchilar sahifalari | Jahongir | tayyor **08.01** | T-37 |
| [T-46](https://github.com/suyunovdev/Market/issues/46) Qaytarish API | Muhammadali | kontrakt 14.01, tayyor **17.01** | T-52 |
| [T-59](https://github.com/suyunovdev/Market/issues/59) Onlayn buyurtmalar API | Husanjon | kontrakt 19.01, tayyor **24.01** | T-64 |
| [T-60](https://github.com/suyunovdev/Market/issues/60) Buyurtmani sotuvga aylantirish va smena hisoboti | Muhammadali | kontrakt 21.01, tayyor **24.01** | T-64 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (bajarilgan ✓)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/niginaxon-frontend-3.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] Darsda (T-04, arxitekturani Ilyos tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-21 — Kassa ekrani prototipi (soxta ma'lumot bilan)** (muddat 30.12). Issue'ni ([T-21](https://github.com/suyunovdev/Market/issues/21)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/niginaxon.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
