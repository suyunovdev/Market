# TZ: Muhammad Majidov — Frontend-2

| | |
| --- | --- |
| **Rol** | Frontend: tovarlar va toifalar, ombor sahifalari (kirim, qoldiq, inventarizatsiya), onlayn vitrina |
| **Papkalar** | `pages/products/`, `pages/categories/`, `pages/stock/`, `pages/receipts/`, `pages/write-offs/`, `pages/inventories/`, `pages/transfers/`, `pages/vitrina/`, `layouts/PublicLayout.tsx` |
| **Review juftligi** | Dalerjon |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.3, 7.4, 7.11-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.5, 4.6, 4.12 (ochiq qism) |

Sizning sahifalaringizda do'kon egasi va omborchi kunining yarmini o'tkazadi: yuzlab tovar, kirim, sanash. Ular **tez** ishlashi kerak — klaviatura bilan, sichqonchasiz ham. Vitrina esa xaridor telefonda ko'radigan yagona sahifa — u chiroyli va yengil bo'lishi kerak.

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-20 | Toifalar va tovarlar sahifalari | 30.12 | Husanjon (T-14, kontrakt 24.12), Nurmuhammad (T-09) |
| T-29 | Kirim va qoldiq sahifalari | 06.01 | Husanjon (T-27, kontrakt 31.12), Jahongir (T-28), Nurmuhammad (T-24) |
| T-50 | Hisobdan chiqarish va inventarizatsiya sahifalari | 15.01 | Husanjon (T-32, kontrakt 08.01) |
| T-51 | Tovar rasmi, import va ko'chirish sahifalari | 20.01 | Husanjon (T-44, T-45) |
| T-63 | Onlayn vitrina (mobil, Telegram Mini App) | 26.01 | Husanjon (T-58, T-59), Behruzbek (T-57), Nurmuhammad (T-55) |
| T-75 | Xatolarni tuzatish: tovar, ombor, vitrina | 31.01 | QA ro'yxati |

---

## T-20 · Toifalar va tovarlar sahifalari · 30.12

**Maqsad:** ega tovarlarni tez kiritadi va topadi. API — `api.md` 4.5 (kontrakt 24.12 dan soxta javob bilan ishlang).

1. **`/categories`:** jadval (nom, tartib, tovarlar soni, holat), qo'shish va tahrir — modal.
2. **`/products`:** jadval — nom, toifa, shtrix-kod, birlik, narx, tannarx (CASHIER'da ustun yo'q), joriy filialdagi qoldiq (`useBranch()`), holat. Qidiruv (debounce 300 ms) — nom, shtrix-kod yoki artikul; toifa, "kam qolgan", "vitrinada" filtrlari; sahifalash URL'da (`useTableParams`).
3. **Tovar drawer'i** (qo'shish va tahrir): nom, toifa, shtrix-kod (skaner bilan ham to'ldiriladi — maydonda turganda skanerlash), artikul, birlik, sotuv narxi (`MoneyInput`), kam qolgan chegarasi (`QuantityInput` — birlikka qarab), vitrinada ko'rsatish, tavsif. "Shtrix-kod yaratish" tugmasi (kodi yo'q tovarda). `BARCODE_TAKEN` → maydon ostida xato.
4. **Tezkor kiritish:** drawer'da "Saqlash va yana qo'shish" — forma tozalanadi, toifa va birlik saqlanib qoladi. `Enter` — saqlash.
5. Narx o'zgarganda tasdiq so'ramaydi, lekin "Narx o'zgardi: 12 000 → 13 500" xabari chiqadi.

**Qabul mezoni**

- [ ] Toifa va tovar qo'shiladi, tahrirlanadi, nofaol qilinadi
- [ ] Qidiruv shtrix-kod, artikul va nom bo'yicha ishlaydi; filtrlar URL'da saqlanadi
- [ ] Kassir tannarxni ko'rmaydi, tahrir tugmalari yo'q
- [ ] 10 ta tovarni sichqonchasiz kiritish mumkin (Tab, Enter)

## T-29 · Kirim va qoldiq sahifalari · 06.01

**Maqsad:** yetkazib beruvchidan kelgan tovarni kiritish va qoldiqni ko'rish. API — `api.md` 4.6 (qoldiq, harakatlar, kirim), dizayn — T-24.

1. **`/receipts`:** ro'yxat (№, sana, filial, yetkazib beruvchi, summa, holat), filtrlar.
2. **`/receipts/new` va `/receipts/:id`** (DRAFT — tahrir, POSTED — faqat ko'rish):
   - yuqorida: filial, yetkazib beruvchi (`SupplierSelect` — Umidjon T-22; ro'yxatda yo'q bo'lsa — shu yerda qo'shish), izoh;
   - qatorlar jadvali: tovar (`ProductSelect` — qidiruv yoki skaner), miqdor (`QuantityInput`), kirim narxi, summa (avtomatik); qator qo'shish `Enter` bilan;
   - pastda jami; "Qoralama saqlash", "O'tkazish" (tasdiq: "Qoldiqqa qo'shiladi, keyin o'zgartirib bo'lmaydi"), "Bekor qilish".
   - O'tkazilganda: "Qoldiq yangilandi, tannarx qayta hisoblandi".
3. **`/stock`:** qoldiq jadvali — tovar, miqdor, band, bo'sh, kam qolgan belgisi (qizil), tannarx va qiymat (CASHIER'da yo'q); OWNER uchun ostida jami qiymat. Filtrlar: qidiruv, toifa, "faqat kam qolgan".
4. **`/stock/movements`:** harakatlar tarixi — vaqt, tovar, tur (rangli belgi — `labels.ts`), miqdor (+ yashil / − qizil), qoldiq, hujjat (bosilsa ochiladi), xodim.

**Qabul mezoni**

- [ ] Kirim qoralama sifatida saqlanadi va o'tkaziladi, qoldiq sahifasida darhol ko'rinadi
- [ ] O'tkazilgan kirimni o'zgartirib bo'lmaydi (tugmalar yo'q)
- [ ] Har tovarning harakatlar tarixi va hujjatlari ko'rinadi
- [ ] 50 qatorli kirim sekinlashmaydi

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
- `ProductSelect`, `QuantityInput`, `SupplierSelect` — Umidjon yozadi (T-22, 28.12). Tayyor bo'lmasa, vaqtincha oddiy `Select` bilan ishlang va Umidjonga ayting — o'zingiz ikkinchi nusxa yozmang.
