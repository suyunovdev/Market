# TZ: Nurmuhammad — Dizayner

| | |
| --- | --- |
| **Rol** | Dizayner: hisobotlar, dashboard va super-admin dizayni; vitrina, Mini App va landing dizayni; UI tekshiruvi |
| **Asboblar** | Figma (fayl "Market — UI kit", jamoaga **can edit** bilan ulashiladi); repoda `docs/dizayn/` |
| **Review juftligi** | Ilyos (dizayn), Muhammad Tovboyev (landing) |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 1, 5, 7, 8, 9-bo'limlar; [api.md](../api.md) — 2 (xato kodlari va matnlar) |

Siz Market'ning "ko'rinishi"siz. Uchta har xil foydalanuvchi bor: **kassir** (tez, katta tugmalar, klaviatura, kuniga 8 soat bir ekranda), **do'kon egasi** (jadvallar, raqamlar, telefondan ham), **xaridor** (vitrina — telefonda, chiroyli va oddiy). Har biri uchun dizayn boshqacha bo'ladi, lekin bitta tokenlar tizimida.

**Ish usuli:** har dizayn Figma'da va qisqa matn bilan repoda (`docs/dizayn/<task>.md`: ekranlar ro'yxati, holatlar, Figma havolasi, matnlar). Frontendchi Figma'ni ochmasdan ham shu fayldan nima qilishni tushunishi kerak. Figma'da komponentlar AntD'ga mos nomlansin (Button, Table, Drawer) — frontendchi qaysi komponentni ishlatishni bilsin.

> **28.12 dagi taqsimot:** T-08 va T-24 Muhammad Tovboyevga, T-09 Dalerjonga, T-23 Niginaxonga o'tdi. Sizda T-40, T-55 va T-67 qoldi.

## Tasklar

| ID | Task | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- |
| T-40 | Hisobotlar, dashboard va super-admin dizayni | 09.01 | Dalerjon (T-49), Umidjon (T-65, T-66) |
| T-55 | Vitrina, Mini App va landing dizayni | 16.01 | Muhammad Majidov (T-63), Muhammad Tovboyev (T-68) |
| T-67 | UI tekshiruvi va matnlar | 27.01 | Frontend (H6 tuzatishlari) |

---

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
