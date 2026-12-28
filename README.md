# Dalerjon — Frontend-1 (frontend yetakchisi)

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/dalerjon`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Frontend-1 (frontend yetakchisi) |
| **Nima qilasiz** | Frontend skeleti va menyu, dizayn tokenlari va UI kit, kirish va ro'yxatdan o'tish, xodimlar, sozlamalar, super-admin paneli, onlayn buyurtmalar sahifasi |
| **Sizning papkalaringiz** | `frontend/src/app/`, `auth/`, `layouts/`, `pages/auth/`, `staff/`, `settings/`, `profile/`, `admin/`, `orders/`; `docs/dizayn/tokenlar.md`, `ui-kit.md` |
| **GitHub** | [`dalerqurbonov56-lang`](https://github.com/dalerqurbonov56-lang) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Muhammad Majidov — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/dalerjon-frontend-1.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/dalerjon-frontend-1.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/dalerjon.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/dalerjon.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [8 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Adalerjon) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

> **28.12 dagi taqsimot:** sizga T-09 (dizayn tokenlari va UI kit, 02.01; qoralama 30.12) qo'shildi. Figma shart emas — natija `docs/dizayn/` va `theme.ts` da. Har task tafsiloti — issue'ning o'zida.

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-07](https://github.com/suyunovdev/Market/issues/7) | Frontend skeleti: tema, menyu, rol himoyasi | — | **23.12** | H1 · 23.12 |
| [T-09](https://github.com/suyunovdev/Market/issues/9) | Dizayn tokenlari va UI kit | qoralama 30.12 | **02.01** | Yangi yil · 06.01 |
| [T-18](https://github.com/suyunovdev/Market/issues/18) | Kirish, ro'yxatdan o'tish va parol sahifalari | — | **29.12** | Demo №1 · 30.12 |
| [T-19](https://github.com/suyunovdev/Market/issues/19) | Xodimlar, filiallar va sozlamalar sahifalari | — | **30.12** | Demo №1 · 30.12 |
| [T-36](https://github.com/suyunovdev/Market/issues/36) | Filial tanlagich, profil va tarif sahifasi | — | **09.01** | Demo №2 · 13.01 |
| [T-49](https://github.com/suyunovdev/Market/issues/49) | Super-admin paneli | — | **19.01** | H4 · 20.01 |
| [T-62](https://github.com/suyunovdev/Market/issues/62) | Buyurtmalar sahifasi va Telegram'ni ulash | — | **26.01** | Demo №3 · 27.01 |
| [T-74](https://github.com/suyunovdev/Market/issues/74) | Xatolarni tuzatish: umumiy sahifalar, sozlamalar, buyurtmalar | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-07](https://github.com/suyunovdev/Market/issues/7) Frontend skeleti: tema, menyu, rol himoyasi | Butun frontend |
| [T-09](https://github.com/suyunovdev/Market/issues/9) Dizayn tokenlari va UI kit | Dalerjon (T-07), Niginaxon (T-22), Husanjon (T-20) |
| [T-18](https://github.com/suyunovdev/Market/issues/18) Kirish, ro'yxatdan o'tish va parol sahifalari | Demo №1 |
| [T-19](https://github.com/suyunovdev/Market/issues/19) Xodimlar, filiallar va sozlamalar sahifalari | Demo №1 |
| [T-49](https://github.com/suyunovdev/Market/issues/49) Super-admin paneli | Demo 20.01 |
| [T-62](https://github.com/suyunovdev/Market/issues/62) Buyurtmalar sahifasi va Telegram'ni ulash | Demo №3 |
| [T-74](https://github.com/suyunovdev/Market/issues/74) Xatolarni tuzatish: umumiy sahifalar, sozlamalar, buyurtmalar | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Ilyos | tayyor **21.12** | — |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Muhammad Tovboyev | tayyor **04.01** | — |
| [T-11](https://github.com/suyunovdev/Market/issues/11) Kirish va sessiyalar (telefon bilan) | Jahongir | kontrakt 30.12, tayyor **02.01** | T-18 |
| [T-12](https://github.com/suyunovdev/Market/issues/12) Ro'yxatdan o'tish: yangi do'kon | Muhammadali | kontrakt 30.12, tayyor **02.01** | T-18 |
| [T-16](https://github.com/suyunovdev/Market/issues/16) Xodimlar API | Jahongir | kontrakt 24.12, tayyor **28.12** | T-19 |
| [T-17](https://github.com/suyunovdev/Market/issues/17) Filiallar va do'kon sozlamalari API | Jahongir | kontrakt 25.12, tayyor **29.12** | T-19 |
| [T-22](https://github.com/suyunovdev/Market/issues/22) Umumiy komponentlar | Niginaxon | tayyor **02.01** | — |
| [T-26](https://github.com/suyunovdev/Market/issues/26) Tariflar va limitlar | Behruzbek | kontrakt 04.01, tayyor **08.01** | T-36 |
| [T-40](https://github.com/suyunovdev/Market/issues/40) Hisobotlar, dashboard va super-admin dizayni | Nurmuhammad | tayyor **09.01** | T-49 |
| [T-43](https://github.com/suyunovdev/Market/issues/43) Super-admin API | Behruzbek | kontrakt 12.01, tayyor **15.01** | T-49 |
| [T-57](https://github.com/suyunovdev/Market/issues/57) Telegram bot | Behruzbek | kontrakt 19.01, tayyor **24.01** | T-62 |
| [T-59](https://github.com/suyunovdev/Market/issues/59) Onlayn buyurtmalar API | Husanjon | kontrakt 19.01, tayyor **24.01** | T-62 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (bajarilgan ✓)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/dalerjon-frontend-1.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] Darsda (T-04, arxitekturani Ilyos tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-07 — Frontend skeleti: tema, menyu, rol himoyasi** (muddat 23.12). Issue'ni ([T-07](https://github.com/suyunovdev/Market/issues/7)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/dalerjon.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
