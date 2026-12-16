# TZ: Muhammad Tovboyev — QA va landing

| | |
| --- | --- |
| **Rol** | Sifat nazorati: test reja, test keyslari, har hafta staging'da regress, xatolar ro'yxati; landing sahifa |
| **Papkalar** | `docs/qa/`, `landing/` |
| **Review juftligi** | Nurmuhammad (landing), Ilyos (`docs/qa/`) |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 1, 7, 8, 9, 10.1-bo'limlar; [api.md](../api.md) — 2 (xato kodlari) |

Siz platformani **do'kon egasi, kassir va xaridor ko'zi bilan** tekshirasiz: dasturchi "ishlaydi" desa ham, siz sinab ko'rmaguningizcha task tayyor emas. Sizning ishingiz hech kimni to'sib qo'ymaydi, lekin demolar va pilot sizning ro'yxatingizga qarab o'tadi.

**Ish usuli:** test keys — `docs/qa/keyslar/<modul>.md` da jadval (ID, oldingi holat, qadamlar, kutilgan natija, rol). Xato — GitHub issue (`bug` shabloni: qadamlar, kutilgan, haqiqiy, skrinshot, muhit, rol), tegishli egaga assign, ustuvorlik bilan (kritik / yuqori / o'rta / past). Staging parollari — faqat Ilyosdan, shaxsiy xabarda; hech qayerga yozilmaydi (F-2 da test skriptiga yozilib, sizib chiqqan).

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-10 | Test reja va QA tartibi | 23.12 | — |
| T-25 | Demo №1 keyslari va regress | 29.12 | Behruzbek, Jahongir, Husanjon (H2 API), Dalerjon, Muhammad Majidov (H2 sahifalari) |
| T-31 | Ombor va kirim keyslari | 06.01 | Husanjon (T-27), Muhammad Majidov (T-29) |
| T-41 | Kassa keyslari va Demo №2 regress | 12.01 | Muhammadali (T-33), Niginaxon (T-37) |
| T-56 | Qarz, ombor va hisobot keyslari | 19.01 | Jahongir (T-35, T-48), Husanjon (T-32) |
| T-68 | Landing sahifa | 22.01 | Nurmuhammad (T-55) |
| T-69 | Vitrina, buyurtma va Telegram keyslari | 26.01 | Husanjon (T-58, T-59), Behruzbek (T-57), Muhammad Majidov (T-63) |
| T-78 | To'liq regress va pilot cheklisti | 01.02 | Hamma (H6 tuzatishlari) |

---

## T-10 · Test reja va QA tartibi · 23.12

1. `docs/qa/test-reja.md`: nima tekshiriladi (modullar ro'yxati), qayerda (staging, test do'konlari), qachon (har seshanba regress — demodan bir kun oldin), qanday (keys jadvali shakli), xato ustuvorligi qoidasi:
   - **kritik** — pul yoki qoldiq noto'g'ri, boshqa do'kon ma'lumoti ko'rinadi, sotib bo'lmaydi;
   - **yuqori** — asosiy oqim ishlamaydi, aylanib o'tish yo'li bor;
   - **o'rta** — noqulay yoki chiroysiz, lekin ishlaydi;
   - **past** — matn, kichik ko'rinish.
2. `.github/ISSUE_TEMPLATE/bug.yml` ni ko'rib chiqing va kerak bo'lsa to'ldiring.
3. Staging'da **ikki test do'koni** (A va B) — har keysda ikkalasi bilan ham tekshirish odati (do'konlar ajratilishi).

**Qayerdan boshlash:** F-2 dagi `docs/qa/test-reja.md` va `docs/qa/keyslar/` — tayyor namuna.

**Qabul mezoni**

- [ ] Test reja va ustuvorlik qoidasi repoda
- [ ] Xato shabloni ishlaydi

## T-25 · Demo №1 keyslari va regress · 29.12

1. Keyslar (`docs/qa/keyslar/auth-dokon.md`): ro'yxatdan o'tish (to'g'ri, band telefon, qisqa parol, 4-urinish), kirish (to'g'ri, xato parol, bloklangan xodim, 6-urinish), parolni almashtirish, har rol bilan menyu, xodim qo'shish va bloklash, filial, toifa va tovar (shtrix-kod dublikati).
2. **Do'konlar ajratilishi** — alohida keyslar: A do'kon xodimi B do'konning tovar, xodim, filial sahifasini **manzil satriga id yozib** ochishga urinadi → "topilmadi".
3. 29.12 da staging'da hammasini o'tkazing, natija jadvali (`docs/qa/natijalar/2026-12-29.md`: keys, o'tdi/yiqildi, issue) va xatolar — issue.

**Qabul mezoni**

- [ ] Kamida 30 keys, do'konlar ajratilishi keyslari bilan
- [ ] Natija jadvali va issue'lar demodan oldin tayyor

## T-31 · Ombor va kirim keyslari · 06.01

1. Keyslar (`docs/qa/keyslar/ombor.md`): kirim qoralamasi, o'tkazish, o'tkazilganni o'zgartirishga urinish, tannarx (qo'lda hisoblab solishtiring: 10 × 1 000 + 10 × 2 000 → 1 500), kg tovar (1,255 kg), harakatlar tarixi, kam qolgan belgisi, kassir tannarxni ko'rmaydi.
2. Staging'da o'tkazing, natija va issue'lar.

**Qabul mezoni**

- [ ] Kamida 20 keys, tannarx hisobi qo'lda tekshirilgan
- [ ] Natija jadvali va issue'lar

## T-41 · Kassa keyslari va Demo №2 regress · 12.01

1. Keyslar (`docs/qa/keyslar/kassa.md`): smena ochish/yopish (farq bilan), skaner bilan sotuv, noma'lum shtrix-kod, kg tovar, aralash to'lov va qaytim, qarzga (mijozsiz, limitdan oshib), kassir chegirmasi chegarasi, qoldiq yetmaydi, **internet uzilganda qayta bosish** (DevTools → Offline → Online → qayta "Tasdiqlash": bitta chek bo'lishi kerak), chek chop etish (PDF'ga 80 mm va 58 mm), sotuvlar tarixi.
2. Klaviatura bilan to'liq sotuv (sichqonchasiz).
3. Staging'da o'tkazing — 12.01 (Demo №2 dan bir kun oldin); natija va issue'lar.

**Qabul mezoni**

- [ ] Kamida 30 keys, "ikki marta bosish" va "internet uzilishi" keyslari bilan
- [ ] Natija jadvali va issue'lar demodan oldin

## T-56 · Qarz, ombor va hisobot keyslari · 19.01

1. **Qarz** (`docs/qa/keyslar/qarz.md`): qarzga sotuv → daftar; qisman to'lov; qarzdan ko'p to'lov; qaytarish "qarzidan ayirish"; daftar oxiridagi qoldiq = kartadagi qarz.
2. **Qaytarish:** qisman, to'liq, chegirmali chek (summa qo'lda hisoblanadi), kassir kechagi sotuvni qaytara olmaydi.
3. **Inventarizatsiya va hisobdan chiqarish.**
4. **Hisobot:** bir kunlik sotuvlarni qo'lda yig'ib, hisobotdagi raqam bilan solishtiring (savdo, qaytarish, sof, usullar bo'yicha); Excel fayl ochiladi va raqamlar bir xil.
5. Staging'da o'tkazing — 19.01; natija va issue'lar.

**Qabul mezoni**

- [ ] Kamida 30 keys; hisobot raqamlari qo'lda hisob bilan solishtirilgan
- [ ] Natija jadvali va issue'lar

## T-68 · Landing sahifa · 22.01

**Maqsad:** `market.<domen>/` — do'kon egasi Market haqida bilib, ro'yxatdan o'tadi. Dizayn va matnlar — T-55 (Nurmuhammad).

1. `landing/` papkasi — **statik** HTML + CSS (+ ozgina JS): `index.html`, `styles.css`, `images/`. React emas — tez ochilishi uchun. Nginx `/` ni shu yerdan beradi (Ilyos sozlaydi).
2. Bo'limlar: sarlavha va "14 kun bepul — do'kon ochish" (`/register`), imkoniyatlar, kimlar uchun, tariflar (narxlarni qo'lda emas, `GET /api/plans` dan JS bilan olsa yaxshi; ishlamasa — HTML'dagi qiymatlar ko'rinadi), savol-javob, aloqa, "Kirish" (`/login`).
3. Mobil birinchi (375 px), rasmlar siqilgan (WEBP), `loading="lazy"`.
4. SEO: `title`, `description`, Open Graph (Telegram'da havola chiroyli chiqishi uchun), `favicon`.
5. Lighthouse (mobil): Performance ≥ 90, Accessibility ≥ 90, SEO ≥ 90.

**Qayerdan boshlash:** Smart Market imtihonidagi HTML/CSS tajribangiz yetarli. Avval mobil versiya, keyin desktop.

**Qabul mezoni**

- [ ] Landing dizaynga mos, mobil va desktop'da buzilmaydi
- [ ] "Do'kon ochish" va "Kirish" tugmalari ishlaydi
- [ ] Lighthouse talablari bajarilgan (hisobot skrinshoti PR'da)

## T-69 · Vitrina, buyurtma va Telegram keyslari · 26.01

1. Keyslar (`docs/qa/keyslar/onlayn.md`): vitrina (telefonda), savatcha, eng kam summa, yetkazib berish, tugagan tovar, buyurtma → xodimga Telegram xabari → tasdiqlash (qoldiq band — kassada shu tovarni sotib bo'lmaydi) → tayyor → kassada topshirish → sotuvlar ro'yxatida `ONLINE`; bekor qilish (band bo'shaydi); xaridorga holat xabarlari (Mini App orqali); FREE tarifdagi do'kon vitrinasi buyurtma qabul qilmaydi; bloklangan do'kon vitrinasi.
2. **Telegram:** `t.me/<staging bot>?start=s_<slug>` — Mini App ochiladi; xodimni ulash.
3. iPhone va Android'da, Telegram ichida va oddiy brauzerda.
4. Staging'da o'tkazing — 26.01 (Demo №3 dan bir kun oldin); natija va issue'lar.

**Qabul mezoni**

- [ ] Kamida 25 keys, Telegram va ikki xil telefon bilan
- [ ] Natija jadvali va issue'lar demodan oldin

## T-78 · To'liq regress va pilot cheklisti · 01.02

1. Feature freeze'dan keyin (28.01–31.01) tuzatilgan har issue'ni qayta tekshirib yopish yoki qaytarish.
2. 31.01: barcha keyslar bo'yicha to'liq regress → `docs/qa/natijalar/2027-01-31.md`.
3. **Pilot cheklisti** (`docs/qa/pilot.md`): do'konda nima o'rnatiladi va tekshiriladi — brauzer, chek printeri (80 mm), USB skaner, internet, kassir uchun 1 sahifalik yo'riqnoma (smena ochish, sotuv, qaytarish, smena yopish), muammo bo'lsa kimga qo'ng'iroq qilinadi.
4. Ochiq qolgan kritik xato bo'lsa — Ilyosga: production'ga chiqarib bo'lmaydi.

**Qabul mezoni**

- [ ] To'liq regress natijasi repoda, ochiq kritik xato yo'q (yoki Ilyosga aytilgan)
- [ ] Pilot cheklisti va kassir yo'riqnomasi tayyor

---

## Eslatmalar

- Har seshanba (demodan bir kun oldin) — regress kuni. Shu kuni darsga kela olmasangiz, oldindan Ilyosga ayting: regressni boshqa kuni qilish mumkin, lekin tashlab ketib bo'lmaydi.
- Xato topsangiz, tuzatishni o'zingiz yozmaysiz — issue ochib, egasiga berasiz.
