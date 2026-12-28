# Soliyev Jahongir — Backend-4

> **Bu branch — sizning shaxsiy sahifangiz** (`jamoa/jahongir`): vazifalaringiz, muddatlar, kim sizni kutadi va birinchi qadamlar.
> Bu branch faqat o'qish uchun. **Kod yozish uchun har task'ga yangi branch `main`dan ochiladi** (`git switch main && git pull && git switch -c feature/T-XX-...`).
> Umumiy loyiha sahifasi: [main branch](https://github.com/suyunovdev/Market).

| | |
| --- | --- |
| **Loyiha** | Market — do'konlar uchun SaaS platforma (F-18) |
| **Rolingiz** | Backend-4 |
| **Nima qilasiz** | Kirish va sessiyalar, xodimlar, filiallar va sozlamalar, mijozlar va qarz daftar, yetkazib beruvchilar, xarajatlar, hisobotlar va dashboard; mijozlar sahifalari |
| **Sizning papkalaringiz** | `backend/src/auth/` (kirish), `users/`, `store/`, `customers/`, `suppliers/`, `expenses/`, `reports/`; `frontend/src/pages/customers/`, `suppliers/` |
| **GitHub** | [`soliyevu84`](https://github.com/soliyevu84) — repoga qo'shilgan ✓, issue'laringiz sizga biriktirilgan |
| **Review juftingiz** | Muhammadali — siz uning PR'larini, u sizning PR'laringizni ko'radi |
| **Sizning TZ'ingiz** | [docs/tz/jahongir-backend-4.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/jahongir-backend-4.md) — har task bo'yicha qadamlar va qabul mezoni |
| **AI uchun ko'rsatma** | [docs/ai/jahongir.md](https://github.com/suyunovdev/Market/blob/main/docs/ai/jahongir.md) — AI yordamchingizga shu faylni bering |
| **Issue'laringiz** | [11 ta task](https://github.com/suyunovdev/Market/issues?q=is%3Aissue+label%3Aism%3Ajahongir) |
| **Muddat** | 18.12.2026 – 03.02.2027, har chorshanba darsda demo |

> **28.12 dagi taqsimot:** sizga T-11 (kirish va sessiyalar, 02.01), T-39 (mijozlar va yetkazib beruvchilar sahifalari, 08.01) va T-53 (mijoz kartasi, 14.01) qo'shildi. Har task tafsiloti — issue'ning o'zida.

## Vazifalaringiz

| Task (issue) | Nima | Kontrakt | Muddat | Hafta |
| --- | --- | --- | --- | --- |
| [T-11](https://github.com/suyunovdev/Market/issues/11) | Kirish va sessiyalar (telefon bilan) | 30.12 | **02.01** | Yangi yil · 06.01 |
| [T-16](https://github.com/suyunovdev/Market/issues/16) | Xodimlar API | 24.12 | **28.12** | Demo №1 · 30.12 |
| [T-17](https://github.com/suyunovdev/Market/issues/17) | Filiallar va do'kon sozlamalari API | 25.12 | **29.12** | Demo №1 · 30.12 |
| [T-28](https://github.com/suyunovdev/Market/issues/28) | Mijozlar va yetkazib beruvchilar API | 31.12 | **06.01** | Yangi yil · 06.01 |
| [T-35](https://github.com/suyunovdev/Market/issues/35) | Qarz daftar va to'lovlar API | 08.01 | **12.01** | Demo №2 · 13.01 |
| [T-39](https://github.com/suyunovdev/Market/issues/39) | Mijozlar va yetkazib beruvchilar sahifalari | — | **08.01** | Demo №2 · 13.01 |
| [T-47](https://github.com/suyunovdev/Market/issues/47) | Xarajatlar API | 14.01 | **16.01** | H4 · 20.01 |
| [T-48](https://github.com/suyunovdev/Market/issues/48) | Hisobotlar API | 15.01 | **20.01** | H4 · 20.01 |
| [T-53](https://github.com/suyunovdev/Market/issues/53) | Mijoz kartasi: qarz daftar va to'lov | — | **14.01** | H4 · 20.01 |
| [T-61](https://github.com/suyunovdev/Market/issues/61) | Dashboard API | 21.01 | **23.01** | Demo №3 · 27.01 |
| [T-73](https://github.com/suyunovdev/Market/issues/73) | Xatolarni tuzatish: xodim, mijoz, qarz, hisobot | — | **31.01** | Yakuniy · 03.02 |

**Kontrakt** — shu kuni API shakli (soxta javob bilan) tayyor bo'lishi kerak, chunki boshqa jamoadosh shunga qarab ishni boshlaydi. **Muddat** — task to'liq tayyor, `main`ga merge bo'lgan va staging'da ishlaydi.

## Sizni kim kutadi

Siz kechiksangiz, bular ham kechikadi. Kechikish xavfi bo'lsa — **muddatdan oldin** guruhga yozing.

| Sizning taskingiz | Kim kutadi |
| --- | --- |
| [T-11](https://github.com/suyunovdev/Market/issues/11) Kirish va sessiyalar (telefon bilan) | Dalerjon (T-18) |
| [T-16](https://github.com/suyunovdev/Market/issues/16) Xodimlar API | Dalerjon (T-19) |
| [T-17](https://github.com/suyunovdev/Market/issues/17) Filiallar va do'kon sozlamalari API | Dalerjon (T-19) |
| [T-28](https://github.com/suyunovdev/Market/issues/28) Mijozlar va yetkazib beruvchilar API | Jahongir (T-39), Muhammadali (T-33), Husanjon (T-29, T-59) |
| [T-35](https://github.com/suyunovdev/Market/issues/35) Qarz daftar va to'lovlar API | Jahongir (T-53) |
| [T-39](https://github.com/suyunovdev/Market/issues/39) Mijozlar va yetkazib beruvchilar sahifalari | Niginaxon (T-37) |
| [T-47](https://github.com/suyunovdev/Market/issues/47) Xarajatlar API | Umidjon (T-54) |
| [T-48](https://github.com/suyunovdev/Market/issues/48) Hisobotlar API | Umidjon (T-65), Jahongir (T-61) |
| [T-53](https://github.com/suyunovdev/Market/issues/53) Mijoz kartasi: qarz daftar va to'lov | Demo 20.01 |
| [T-61](https://github.com/suyunovdev/Market/issues/61) Dashboard API | Umidjon (T-66) |
| [T-73](https://github.com/suyunovdev/Market/issues/73) Xatolarni tuzatish: xodim, mijoz, qarz, hisobot | Pilot |

## Siz kimni kutasiz

| Task | Kim qiladi | Qachon tayyor | Sizning qaysi taskingiz uchun |
| --- | --- | --- | --- |
| [T-01](https://github.com/suyunovdev/Market/issues/1) Skelet, CI va staging | Ilyos | tayyor **20.12** | — |
| [T-04](https://github.com/suyunovdev/Market/issues/4) Arxitekturani jamoaga tushuntirish | Ilyos | tayyor **21.12** | — |
| [T-05](https://github.com/suyunovdev/Market/issues/5) Baza sxemasi, migratsiya va seed | Husanjon | tayyor **30.12** | — |
| [T-06](https://github.com/suyunovdev/Market/issues/6) Pul, miqdor va raqamlash utilitlari | Muhammadali | tayyor **23.12** | — |
| [T-07](https://github.com/suyunovdev/Market/issues/7) Frontend skeleti: tema, menyu, rol himoyasi | Dalerjon | tayyor **23.12** | — |
| [T-08](https://github.com/suyunovdev/Market/issues/8) Wireframe'lar va asosiy oqimlar | Muhammad Tovboyev | tayyor **04.01** | — |
| [T-13](https://github.com/suyunovdev/Market/issues/13) Do'konlarni ajratish, rollar va filial ruxsati | Muhammadali | kontrakt 30.12, tayyor **04.01** | — |
| [T-15](https://github.com/suyunovdev/Market/issues/15) Smena API | Muhammadali | kontrakt 26.12, tayyor **30.12** | T-35, T-47 |
| [T-22](https://github.com/suyunovdev/Market/issues/22) Umumiy komponentlar | Niginaxon | tayyor **02.01** | — |
| [T-24](https://github.com/suyunovdev/Market/issues/24) Ombor, kirim va mijozlar ekranlari dizayni | Muhammad Tovboyev | tayyor **05.01** | T-39 |

Kutayotgan narsangiz hali tayyor bo'lmasa — kutib o'tirmang: `docs/api.md` dagi kontrakt (yoki dizayn wireframe'i) bo'yicha soxta ma'lumot bilan ishlang.

## Birinchi qadamlar (18–21 dekabr)

- [ ] GitHub taklifini qabul qilish (bajarilgan ✓)
- [ ] GitHub → Settings → Emails → "Keep my email addresses private" va `git config --global user.email "<...@users.noreply.github.com>"`
- [ ] GitHub'da 2FA (ikki bosqichli kirish) ni yoqish
- [ ] Node.js 24, Git, Docker Desktop, VS Code o'rnatish
- [ ] [arxitektura.md](https://github.com/suyunovdev/Market/blob/main/docs/arxitektura.md), [api.md](https://github.com/suyunovdev/Market/blob/main/docs/api.md), [tz/README.md](https://github.com/suyunovdev/Market/blob/main/docs/tz/README.md) va [o'z TZ'ingizni](https://github.com/suyunovdev/Market/blob/main/docs/tz/jahongir-backend-4.md) o'qish; tushunmaganlarni yozib qo'yish
- [ ] Darsda (T-04, arxitekturani Ilyos tushuntiradi) savollarni berish
- [ ] Birinchi taskingiz: **T-16 — Xodimlar API** (muddat 28.12). Issue'ni ([T-16](https://github.com/suyunovdev/Market/issues/16)) o'zingizga assign qiling
- [ ] AI yordamchingizga: "`docs/ai/jahongir.md` faylini to'liq o'qi va undagi ko'rsatma bo'yicha ishni boshla"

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
