# TZ: Nurmuhammad — Dizayner

| | |
| --- | --- |
| **Rol** | Dizayner: wireframe va oqimlar, dizayn tokenlari va UI kit, kassa, ombor, hisobot, vitrina va landing dizayni, UI tekshiruvi |
| **Asboblar** | Figma (fayl "Market — UI kit", jamoaga **can edit** bilan ulashiladi); repoda `docs/dizayn/` |
| **Review juftligi** | Ilyos (dizayn), Muhammad Tovboyev (landing) |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 1, 5, 7, 8, 9-bo'limlar; [api.md](../api.md) — 2 (xato kodlari va matnlar) |

Siz Market'ning "ko'rinishi"siz. Uchta har xil foydalanuvchi bor: **kassir** (tez, katta tugmalar, klaviatura, kuniga 8 soat bir ekranda), **do'kon egasi** (jadvallar, raqamlar, telefondan ham), **xaridor** (vitrina — telefonda, chiroyli va oddiy). Har biri uchun dizayn boshqacha bo'ladi, lekin bitta tokenlar tizimida.

**Ish usuli:** har dizayn Figma'da va qisqa matn bilan repoda (`docs/dizayn/<task>.md`: ekranlar ro'yxati, holatlar, Figma havolasi, matnlar). Frontendchi Figma'ni ochmasdan ham shu fayldan nima qilishni tushunishi kerak. Figma'da komponentlar AntD'ga mos nomlansin (Button, Table, Drawer) — frontendchi qaysi komponentni ishlatishni bilsin.

## Tasklar

| ID | Task | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- |
| T-08 | Wireframe'lar va asosiy oqimlar | 23.12 | Butun frontend |
| T-09 | Dizayn tokenlari va UI kit (qoralama 23.12) | 26.12 | Dalerjon (T-07), Umidjon (T-22), Muhammad Majidov (T-20) |
| T-23 | Kassa va chek dizayni | 28.12 | Niginaxon (T-21, T-38) |
| T-24 | Ombor, kirim va mijozlar ekranlari dizayni | 30.12 | Muhammad Majidov (T-29), Umidjon (T-39) |
| T-40 | Hisobotlar, dashboard va super-admin dizayni | 09.01 | Dalerjon (T-49), Umidjon (T-65, T-66) |
| T-55 | Vitrina, Mini App va landing dizayni | 16.01 | Muhammad Majidov (T-63), Muhammad Tovboyev (T-68) |
| T-67 | UI tekshiruvi va matnlar | 27.01 | Frontend (H6 tuzatishlari) |

---

## T-08 · Wireframe'lar va asosiy oqimlar · 23.12

**Maqsad:** hamma sahifaning sxematik ko'rinishi — frontendchilar 24.12 dan nima qurishni biladi.

1. **Oqimlar** (`docs/dizayn/oqimlar.md`, mermaid yoki Figma'dagi diagramma): (1) do'kon ochish → birinchi tovar → kirim → birinchi sotuv; (2) kassada sotuv (skaner, aralash to'lov, qarzga); (3) qaytarish; (4) onlayn buyurtma: vitrina → xodim → kassa; (5) inventarizatsiya.
2. **Wireframe'lar** (kulrang, ranglarsiz) — kamida 14 ekran: login, ro'yxatdan o'tish, dashboard, kassa, to'lov oynasi, smena yopish, tovarlar + drawer, kirim, qoldiq, inventarizatsiya, mijoz kartasi, hisobotlar, buyurtmalar, vitrina (mobil).
3. Har ekranda 4 holat ko'rsatilsin yoki yozilsin: yuklanmoqda, bo'sh, xato, ma'lumot.
4. Kassa wireframe'i 1366×768 da, vitrina — 375 px da.

**Qabul mezoni**

- [ ] 5 oqim va 14 ekran Figma'da, havolasi `docs/dizayn/oqimlar.md` da
- [ ] Ekranlar `arxitektura.md` 5.1 dagi sahifalar va rollarga mos
- [ ] Figma jamoaga **can edit** bilan ulashilgan

## T-09 · Dizayn tokenlari va UI kit · 26.12 (qoralama 23.12)

**Maqsad:** butun ilova bitta rang, shrift va o'lchamlar tizimida. Dalerjon `theme.ts` ga ko'chiradi.

1. **Tokenlar** (`docs/dizayn/tokenlar.md`): ranglar — asosiy (brend), muvaffaqiyat, ogohlantirish, xato, neytrallar; matn darajalari; shrift (o'zbek lotin harflari `o'`, `g'` to'g'ri chiqadigan, masalan Inter yoki Manrope); o'lchamlar (bo'shliqlar, burchak radiusi); AntD token nomlari bilan (`colorPrimary`, `borderRadius` ...).
2. **Kontrast:** har matn/fon juftligi WCAG AA (≥ 4,5:1, katta matn ≥ 3:1) — jadvalda kontrast qiymati bilan. Hover va bosilgan holatlar ham.
3. **Holat ranglari** — `labels.ts` uchun: buyurtma holatlari, hujjat holatlari (qoralama, o'tkazilgan, bekor), harakat turlari (kirim, sotuv, qaytdi, hisobdan chiqarildi, inventarizatsiya, ko'chirish), qarz (qizil) — har biri nom va rang bilan.
4. **UI kit** (Figma): tugmalar, inputlar (pul, miqdor, telefon), jadval, drawer, modal, kartalar, teglar, bo'sh holat, xato holati — AntD komponentlari asosida, o'z ranglarimiz bilan.
5. Faqat yorug' tema (qorong'i — keyin).

**Qayerdan boshlash:** F-2 dagi `docs/dizayn/tokenlar.md` (kontrast jadvali bilan) — tayyor namuna.

**Qabul mezoni**

- [ ] `tokenlar.md` da hamma token AntD nomi bilan
- [ ] Hamma juftlik AA kontrastdan o'tadi (jadvalda)
- [ ] Holatlar nomi va rangi bitta jadvalda
- [ ] UI kit Figma'da

## T-23 · Kassa va chek dizayni · 28.12

**Maqsad:** loyihaning eng muhim ekrani. Niginaxon 28.12 dan quradi.

1. **Kassa** (1366×768 va 1920×1080): qidiruv, toifalar, tovarlar (ro'yxat va kartochka varianti), savatcha, mijoz, chegirma, jami, to'lov tugmasi. Kassir uchun: katta jami summa, katta tugmalar (≥ 44 px), klaviatura yorliqlari tugmalarda ko'rsatilgan (`F8 To'lov`).
2. **To'lov oynasi:** usullar, naqd uchun tez tugmalar, qaytim (juda katta), "Qarzga" (mijozsiz holati ham).
3. **Holatlar:** smena yopiq, tovar topilmadi, qoldiq yetmaydi, internet yo'q, sotuv muvaffaqiyatli.
4. **Smena ochish va yopish** oynalari (kupyura yordamchisi bilan).
5. **Chek** — 80 mm va 58 mm (shrift o'lchami, qatorlar, chiziqlar), X-hisobot (smena hisoboti) cheki.
6. `docs/dizayn/t23-kassa.md` — ekranlar, holatlar, klaviatura jadvali, matnlar.

**Qabul mezoni**

- [ ] Kassa, to'lov oynasi va hamma holat Figma'da, 1366×768 ga sig'adi
- [ ] Chek 80 mm va 58 mm variantlari
- [ ] Matn va klaviatura jadvali repoda

## T-24 · Ombor, kirim va mijozlar ekranlari dizayni · 30.12

1. Tovarlar jadvali va drawer, kirim hujjati (qatorlar jadvali + jami), qoldiq (kam qolgan belgisi), harakatlar tarixi, inventarizatsiya (sanash ekrani, progress, farq ranglari), hisobdan chiqarish.
2. Mijozlar ro'yxati (qarz ustuni), mijoz kartasi (qarz daftar), qarz to'lovi oynasi, yetkazib beruvchilar.
3. `docs/dizayn/t24-ombor-mijozlar.md`.

**Qabul mezoni**

- [ ] Ekranlar Figma'da, har birida 4 holat
- [ ] Inventarizatsiyada farq (+/−) bir qarashda ko'rinadi

## T-40 · Hisobotlar, dashboard va super-admin dizayni · 09.01

1. **Dashboard:** kartalar, 7 kunlik grafik, top tovarlar, ogohlantirishlar; yangi do'kon uchun bo'sh holat (yo'riqnoma); telefon varianti.
2. **Hisobotlar:** tablar, davr filtri, grafiklar (ranglar tokenlardan), Excel tugmasi.
3. **Super-admin:** statistika, do'konlar jadvali, do'kon sahifasi, "Tarif berish" va "Bloklash" oynalari.
4. Tarif sahifasi va sinov banneri (Dalerjon T-36).
5. `docs/dizayn/t40-hisobot-dashboard.md`.

**Qabul mezoni**

- [ ] Dashboard (desktop va telefon), hisobotlar, super-admin Figma'da
- [ ] Grafik ranglari tokenlardan, rang ko'rmaydiganlar uchun ham farqlanadi

## T-55 · Vitrina, Mini App va landing dizayni · 16.01

1. **Vitrina** (375 px asosiy): do'kon sarlavhasi, toifa "chip"lari, tovar kartochkasi (rasmsiz varianti ham), savatcha paneli, buyurtma formasi, holat sahifasi (qadamlar). Telegram Mini App ichida ko'rinishi (Telegram tema ranglari bilan mos).
2. **Landing** (`/`): Market nima, kimlar uchun, imkoniyatlar (kassa, ombor, qarz daftar, onlayn vitrina, Telegram), tariflar, "14 kun bepul — do'kon ochish" tugmasi, savol-javob. Desktop va mobil.
3. `docs/dizayn/t55-vitrina-landing.md` — landing matnlari ham shu yerda (Muhammad Tovboyev ishlatadi).

**Qabul mezoni**

- [ ] Vitrina va holat sahifasi Figma'da (mobil)
- [ ] Landing desktop va mobil, matnlari bilan
- [ ] Hamma tugma va matn kontrasti AA

## T-67 · UI tekshiruvi va matnlar · 27.01

**Maqsad:** feature freeze'dan oldin hamma ekranni dizayn bilan solishtirish.

1. Staging'da har sahifani Figma bilan solishtiring (desktop va 375 px): ranglar, bo'shliqlar, holatlar, matnlar.
2. **Matnlar** (`docs/dizayn/matnlar.md`): bir xil narsa hamma joyda bir xil nomlanadi ("Kirim" — "Prixod" emas; "Mijoz" — "Klient" emas); `api.md` 2-bo'limdagi har xato kodi uchun foydalanuvchiga ko'rinadigan matn.
3. Topilgan har farq — GitHub issue (`ui` yorlig'i, skrinshot, qaysi sahifa, nima bo'lishi kerak), egasiga assign.

**Qabul mezoni**

- [ ] Hamma sahifa tekshirilgan, farqlar issue qilingan
- [ ] `matnlar.md` da atamalar va hamma xato kodi matni
- [ ] Kirill harflari interfeysda yo'q

---

## Eslatmalar

- Frontendchilar sizning dizayningizni kutadi — kechiksangiz, ular wireframe bilan ishlaydi va keyin qayta qiladi. Kechikish xavfi bo'lsa — oldindan ayting.
- UI o'zgargan har PR'da skrinshot bo'ladi — ularni ko'rib, izoh qoldirish ham sizning vazifangiz.
- F-2 saboqi: Figma fayl "Untitled" va faqat "view" bilan ulashilgan edi — hech kim tekshira olmadi. Faylga nom bering va **can edit** bilan ulashing.
