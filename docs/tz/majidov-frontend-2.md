# TZ: Muhammad Majidov — Frontend-2

| | |
| --- | --- |
| **Rol** | Frontend: ombor sahifalari (hisobdan chiqarish, inventarizatsiya, ko'chirish), tovar rasmi va import, onlayn vitrina |
| **Papkalar** | `pages/write-offs/`, `pages/inventories/`, `pages/transfers/`, `pages/vitrina/`, `layouts/PublicLayout.tsx`; `pages/products/` ichida faqat rasm va import (T-51) — qolgani Husanjonda |
| **Review juftligi** | Dalerjon |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.3, 7.4, 7.11-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.5, 4.6, 4.12 (ochiq qism) |

Sizning sahifalaringizda do'kon egasi va omborchi kunining yarmini o'tkazadi: yuzlab tovar, kirim, sanash. Ular **tez** ishlashi kerak — klaviatura bilan, sichqonchasiz ham. Vitrina esa xaridor telefonda ko'radigan yagona sahifa — u chiroyli va yengil bo'lishi kerak.

> **28.12 dagi taqsimot:** T-20 va T-29 Husanjonga o'tdi. Sizda T-50, T-51, T-63 va T-75 qoldi.

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-50 | Hisobdan chiqarish va inventarizatsiya sahifalari | 15.01 | Husanjon (T-32, kontrakt 08.01) |
| T-51 | Tovar rasmi, import va ko'chirish sahifalari | 20.01 | Husanjon (T-44, T-45) |
| T-63 | Onlayn vitrina (mobil, Telegram Mini App) | 26.01 | Husanjon (T-58, T-59), Behruzbek (T-57), Nurmuhammad (T-55) |
| T-75 | Xatolarni tuzatish: tovar, ombor, vitrina | 31.01 | QA ro'yxati |

---

## T-50 · Hisobdan chiqarish va inventarizatsiya sahifalari · 15.01

**Maqsad:** buzilgan tovarni chiqarish va sanash. API — `api.md` 4.6 (T-32, kontrakt 08.01).

1. **`/write-offs`:** ro'yxat va "Hisobdan chiqarish" — filial, sabab (tayyor variantlar: "Muddati o'tgan", "Singan", "Yo'qolgan" + o'zingiz yozish), qatorlar (tovar, miqdor, joriy qoldiq ko'rinadi).
2. **`/inventories`:** ro'yxat; "Yangi inventarizatsiya" — filial va (ixtiyoriy) toifa.
3. **`/inventories/:id`** — sanash ekrani:
   - qatorlar: tovar, shtrix-kod, hozirgi qoldiq, **sanalgan** (input), farq (avtomatik, rangli);
   - skaner bilan: tovar topilib, uning "sanalgan" maydoniga fokus o'tadi;
   - filtr: "sanalmaganlar", "farqi borlar"; progress: "120 / 340 sanaldi";
   - har 30 soniyada yoki "Saqlash" bilan qisman saqlanadi (sahifa yopilsa ham yo'qolmaydi);
   - "Yakunlash" (faqat OWNER, MANAGER) — tasdiq oynasida farqlar xulosasi (+N, −M, summa); `INVENTORY_NOT_COUNTED` → sanalmaganlar filtri ochiladi.

**Qabul mezoni**

- [ ] Hisobdan chiqarish sababi bilan saqlanadi, qoldiq kamayadi
- [ ] Inventarizatsiya skaner bilan sanaladi, qisman saqlanadi va yakunlanadi
- [ ] Omborchi yakunlash tugmasini ko'rmaydi

## T-51 · Tovar rasmi, import va ko'chirish sahifalari · 20.01

**Maqsad:** vitrina uchun rasm, ko'p tovarni bir yo'la kiritish va filiallararo ko'chirish. API — `api.md` 4.5 (T-44), 4.6 (T-45).

1. **Rasm** (tovar drawer'ida): yuklash (sudrab tashlash ham), ko'rish, o'chirish; yuklashdan oldin brauzerda tekshiruv (tur, ≤ 3 MB); `FILE_TOO_LARGE`, `FILE_TYPE_NOT_ALLOWED` xabarlari.
2. **`/products/import`** — 3 qadam: (1) namunani yuklab olish va to'ldirilgan faylni tanlash; (2) `dryRun` natijasi: "Yangi: 120, Yangilanadi: 30, Xato: 4" + xato qatorlar jadvali (qator raqami, sabab); (3) "Import qilish" → natija. FREE tarifda — "Standart tarifda mavjud".
3. **`/transfers`:** ro'yxat va "Ko'chirish" — qayerdan, qayerga, qatorlar (manba filialdagi qoldiq ko'rinadi). T-45 tayyor bo'lmasa (past ustuvorlik), bu qism qoldiriladi.

**Qabul mezoni**

- [ ] Tovar rasmi yuklanadi va jadvalda kichik rasm bo'lib ko'rinadi
- [ ] Import oldin natijani ko'rsatadi, keyin yozadi; xato qatorlar aniq
- [ ] Ko'chirishdan keyin ikkala filial qoldig'i to'g'ri

## T-63 · Onlayn vitrina (mobil, Telegram Mini App) · 26.01

**Maqsad:** xaridor telefonda do'kon tovarlarini ko'radi va buyurtma beradi. API — `api.md` 4.12 (ochiq qism), qoidalar — `arxitektura.md` 7.11, 7.12, dizayn — T-55.

1. **`PublicLayout`** — tokensiz, menyusiz, **mobil birinchi** (375 px asosiy o'lcham). Do'kon nomi, telefoni (qo'ng'iroq tugmasi), manzili.
2. **`/s/:slug`:** toifalar (gorizontal "chip"lar), qidiruv, tovarlar kartochkalari (rasm, nom, narx, "+" tugmasi; tugagan — kulrang "Tugagan"). Cheksiz scroll (sahifalash).
3. **Savatcha** (pastda doim ko'rinadigan panel: "3 ta tovar · 45 000 so'm"): miqdorni o'zgartirish (kg tovarda 0,5 qadam), `localStorage`da saqlanadi (`try/catch`).
4. **Buyurtma formasi:** ism, telefon (`PhoneInput`), olib ketish / yetkazib berish (`deliveryEnabled` bo'lsa; yetkazishda manzil va narx), izoh; jami. `minOrderAmount` dan kam bo'lsa tugma bloklangan va sabab yozilgan. `acceptsOrders = false` bo'lsa — "Do'kon hozir onlayn buyurtma qabul qilmaydi" va faqat katalog.
5. Xatolar: `INSUFFICIENT_STOCK` → savatchada o'sha tovar belgilanadi; `MIN_ORDER_AMOUNT`, `TOO_MANY_REQUESTS` — tushunarli matn.
6. **`/s/:slug/orders/:token`:** buyurtma holati (qadamlar ko'rinishida: Qabul qilindi → Tasdiqlandi → Tayyor → Topshirildi), 30 soniyada yangilanadi; do'kon telefoni.
7. **Telegram Mini App:** `telegram-web-app.js` ulanadi; `window.Telegram?.WebApp` bo'lsa — `ready()`, `expand()`, tema ranglari Telegram'dan, buyurtmada `initData` yuboriladi, ism `initDataUnsafe.user` dan oldindan to'ldiriladi. Oddiy brauzerda ham xuddi shunday ishlaydi.
8. Lighthouse (mobil): Performance ≥ 80, Accessibility ≥ 90. Rasmlar `loading="lazy"`.

**Qabul mezoni**

- [ ] Telefonda katalog, savatcha va buyurtma qulay ishlaydi (375 px)
- [ ] Buyurtma yuboriladi va holat sahifasi ochiladi
- [ ] Telegram'dan Mini App bo'lib ochiladi va buyurtma `TELEGRAM` manbasi bilan keladi
- [ ] Tugagan tovarni savatchaga qo'shib bo'lmaydi
- [ ] Lighthouse talablari bajarilgan

## T-75 · Xatolarni tuzatish: tovar, ombor, vitrina · 31.01

1. QA va Nurmuhammad (T-67) ro'yxatidagi sizning sahifalaringizga oid xatolar: avval kritik, keyin yuqori.
2. Har tuzatish — alohida PR (`fix/T-75-...`), skrinshot bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Vitrina iPhone va Android'da (Telegram ichida ham) tekshirilgan

---

## Eslatmalar

- Siz Dalerjonning juftisiz: uning layout va menyu kodini tushunib turing.
- `ProductSelect`, `QuantityInput`, `SupplierSelect` — Niginaxon yozadi (T-22, 02.01). Tayyor bo'lmasa, vaqtincha oddiy `Select` bilan ishlang va Niginaxonga ayting — o'zingiz ikkinchi nusxa yozmang.
- Tovarlar va kirim sahifalari (T-20, T-29) Husanjonda. T-50 va T-51 shular ustiga quriladi — boshlashdan oldin uning kodini o'qib chiqing.
