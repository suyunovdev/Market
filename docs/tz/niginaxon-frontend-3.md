# TZ: Niginaxon — Frontend-3

| | |
| --- | --- |
| **Rol** | Frontend: kassa ekrani (POS) — smena, sotuv, to'lov, chek, sotuvlar tarixi, qaytarish, onlayn buyurtmani topshirish; umumiy komponentlar; kassa va chek dizayni |
| **Papkalar** | `pages/pos/`, `pages/sales/`, `layouts/PosLayout.tsx`, `features/receipt/`, `features/scanner/`; `components/`, `lib/format.ts`, `lib/labels.ts` (birga Dalerjon bilan), `pages/dev/`; `docs/dizayn/t23-kassa.md` |
| **Review juftligi** | Umidjon |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.5–7.7, 8.2-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.7, `GET /api/pos/catalog` (4.5) |

Kassa — platformaning eng ko'p ishlatiladigan ekrani: kassir kuniga 300 marta chek uradi, orqasida navbat turadi. Shuning uchun asosiy talab — **tezlik va xatosizlik**: skaner bilan bitta tovar 1 soniyada savatchaga tushadi, to'lov 2–3 bosishda, internet uzilsa ham bitta chek ikki marta yozilmaydi.

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-21 | Kassa ekrani prototipi (soxta ma'lumot bilan) | 30.12 | o'zingiz (T-23), Muhammadali (T-33 kontrakti 28.12) |
| T-22 | Umumiy komponentlar | 02.01 | Dalerjon (T-09) |
| T-23 | Kassa va chek dizayni | 02.01 | — |
| T-30 | Smena ekranlari | 06.01 | Muhammadali (T-15) |
| T-37 | Kassa: sotuv, to'lov oynasi va skaner | 12.01 | Muhammadali (T-33), Husanjon (T-27 — `pos/catalog`), Jahongir (T-39 — mijoz tanlash) |
| T-38 | Chek chop etish va sotuvlar tarixi | 13.01 | Muhammadali (T-34, kontrakt 08.01) |
| T-52 | Qaytarish ekrani | 20.01 | Muhammadali (T-46, kontrakt 14.01) |
| T-64 | Kassada buyurtmani topshirish va smena hisoboti | 27.01 | Husanjon (T-59), Muhammadali (T-60) |
| T-76 | Xatolarni tuzatish: kassa ekrani | 31.01 | QA ro'yxati |

---

## T-21 · Kassa ekrani prototipi (soxta ma'lumot bilan) · 30.12

**Maqsad:** backend tayyor bo'lishini kutmasdan, kassa ekranining hamma qismini yasab, kassir kabi sinab ko'rish. Dizayn — T-23 (28.12 dan o'zingizda, prototip bilan birga yuradi).

1. **`PosLayout`** — to'liq ekran, chap menyusiz; yuqorida: do'kon, filial, kassir, smena holati, "Chiqish" (menyuga qaytish).
2. **Ekran qismlari** (1366×768 noutbukda ham sig'sin):
   - chapda: qidiruv (doim fokusda), toifalar, tovarlar ro'yxati yoki kartochkalari (narx, qoldiq);
   - o'ngda: savatcha — qatorlar (nom, miqdor `−` / `+` / qo'lda, narx, summa, o'chirish), mijoz, chegirma, jami (katta harflar bilan), "To'lov" tugmasi.
3. **Klaviatura** (kassir sichqonchasiz ishlay olsin):

   | Tugma | Amal |
   | --- | --- |
   | `F2` | Qidiruvga fokus |
   | `F4` | Mijoz tanlash |
   | `F8` | To'lov oynasi |
   | `+` / `−` | Tanlangan qator miqdori |
   | `Delete` | Tanlangan qatorni o'chirish |
   | `↑` / `↓` | Qatorlar bo'ylab yurish |
   | `Esc` | Oynani yopish; savatchani tozalash — tasdiq bilan |

4. **Soxta ma'lumot:** `pos/mock.ts` — 50 tovar (dona va kg), `api.md` dagi `PosProduct` shaklida. T-33 kontrakti (28.12) kelgach — shu shakl bilan solishtiring.
5. **kg tovar:** savatchaga qo'shilganda miqdor oynasi (`1,250`), dona — darhol `+1`.
6. Savatcha `localStorage`da (`try/catch`) — sahifa yangilansa yo'qolmaydi.

**Qayerdan boshlash:** avval savatcha holati va hisobini (`usePosCart` hook: qo'shish, miqdor, o'chirish, jami) yozing va unit test qiling — keyin UI.

**Qabul mezoni**

- [ ] Hamma qism dizaynga mos, 1366×768 da sig'adi
- [ ] Jadvaldagi hamma tugma ishlaydi
- [ ] Sahifa yangilansa savatcha saqlanadi
- [ ] `usePosCart` hisobi testlangan (kg tovar bilan)

## T-22 · Umumiy komponentlar · 02.01

> **28.12 dagi taqsimot:** bu task Umidjondan sizga o'tdi. Avvalgi muddat — 28.12, yangisi — 02.01.

**Maqsad:** hamma sahifa ishlatadigan komponentlar — bitta joyda, bir xil. Ro'yxat — `arxitektura.md` 5 (`components/`).

Skeletda `PageHeader`, `EmptyState`, `ErrorState`, `ConfirmButton`, `PhoneInput`, `MoneyText`, `MoneyInput`, `StatusTag` bor (F-2 dan). Siz ularni tekshirasiz va yangilarini yozasiz:

1. **`lib/format.ts`:** `formatMoney(12990)` → `12 990 so'm`; `formatQty(1.25, 'KG')` → `1,25 kg`, `formatQty(3, 'PIECE')` → `3 dona`; `formatPhone`; `formatDate`, `formatDateTime` (Toshkent).
2. **`QuantityInput`** — birlikka qarab: `PIECE` — butun son, qolgani 3 xonagacha; vergul ham, nuqta ham qabul qilinadi.
3. **`MoneyInput`** — bo'shliq bilan guruhlangan (`1 250 000`), faqat butun son, manfiy yo'q.
4. **`PhoneInput`** — `+998` prefiks, `90 123 45 67` maska; `998901234567` yoki `+998 90 ...` paste qilinsa ham to'g'ri (F-2 dagi paste xatosi takrorlanmasin — test bilan).
5. **`ProductSelect`** — qidiruv (debounce 300 ms, `GET /products?search=`), variantda nom, shtrix-kod, narx va qoldiq; skanerdan kelgan kodni ham qabul qiladi.
6. **`CustomerSelect`** — qidiruv (ism yoki telefon), variantda qarz; "Yangi mijoz" — shu joyda qo'shish.
7. **`SupplierSelect`**, **`BranchSelect`**, **`DateRangeFilter`** (Bugun, Kecha, 7 kun, Shu oy, O'tgan oy, Boshqa).
8. **`/dev/components`** — hamma komponentlar vitrini (faqat lokal), har holati bilan.
9. Unit testlar: `format.ts`, `QuantityInput` va `PhoneInput` parse qilishi.

**Qayerdan boshlash:** `format.ts` va uning testlari — birinchi PR bo'lib (boshqalar darhol ishlatadi). Keyin inputlar, keyin Select'lar.

**Qabul mezoni**

- [ ] Komponentlar vitrinda hamma holati bilan ko'rinadi
- [ ] Pul, miqdor va telefon formatlari testlangan
- [ ] `PhoneInput` paste qilingan har xil yozuvni to'g'ri saqlaydi (test)
- [ ] Komponentlarda rang kodi yo'q — faqat tema tokenlari

## T-23 · Kassa va chek dizayni · 02.01

> **28.12 dagi taqsimot:** bu task Nurmuhammaddan sizga o'tdi. Avvalgi muddat — 28.12, yangisi — 02.01.

**Sizni kim kutadi:** o'zingiz (T-21, T-38)

**Maqsad:** loyihaning eng muhim ekrani. Kassa prototipini (T-21) o'zingiz qurasiz — dizayn qarorlari shu yerda yoziladi.

**Asbob:** Figma shart emas. Ekranlar — sxema (rasm) yoki T-21 prototipining skrinshotlari; hammasi `docs/dizayn/t23-kassa.md` da. Prototipni qurayotganda qarorlarni shu faylga yozib boring.

1. **Kassa** (1366×768 va 1920×1080): qidiruv, toifalar, tovarlar (ro'yxat va kartochka varianti), savatcha, mijoz, chegirma, jami, to'lov tugmasi. Kassir uchun: katta jami summa, katta tugmalar (≥ 44 px), klaviatura yorliqlari tugmalarda ko'rsatilgan (`F8 To'lov`).
2. **To'lov oynasi:** usullar, naqd uchun tez tugmalar, qaytim (juda katta), "Qarzga" (mijozsiz holati ham).
3. **Holatlar:** smena yopiq, tovar topilmadi, qoldiq yetmaydi, internet yo'q, sotuv muvaffaqiyatli.
4. **Smena ochish va yopish** oynalari (kupyura yordamchisi bilan).
5. **Chek** — 80 mm va 58 mm (shrift o'lchami, qatorlar, chiziqlar), X-hisobot (smena hisoboti) cheki.
6. `docs/dizayn/t23-kassa.md` — ekranlar, holatlar, klaviatura jadvali, matnlar.

**Qabul mezoni**

- [ ] Kassa, to'lov oynasi va hamma holat `docs/dizayn/t23-kassa.md` da (sxema yoki skrinshot), 1366×768 ga sig'adi
- [ ] Chek 80 mm va 58 mm variantlari
- [ ] Matn va klaviatura jadvali repoda

## T-30 · Smena ekranlari · 06.01

**Maqsad:** kassir smenani ochadi va yopadi. API — `api.md` 4.7 (smena), qoidalar — `arxitektura.md` 7.5.

1. Kassaga kirganda `GET /shifts/current` → smena yo'q bo'lsa **`/pos/shift`**: "Smenani ochish" — kassadagi boshlang'ich naqd (`MoneyInput`).
2. Kassa header'ida: smena ochilgan vaqt, "Smenani yopish".
3. **Yopish oynasi:** kassir naqdni sanab kiritadi (ixtiyoriy yordamchi: kupyuralar bo'yicha — 200 000 × N, 100 000 × N, ... — jami avtomatik); "Yopish" → natija: kutilgan, sanalgan, farq (kamomad — qizil, ortiqcha — sariq).
4. `SHIFT_REQUIRED` xatosi istalgan joyda kelsa — smena ochish oynasiga yo'naltiriladi.

**Qabul mezoni**

- [ ] Smenasiz kassada sotib bo'lmaydi — avval ochish so'raladi
- [ ] Yopishda farq aniq ko'rsatiladi
- [ ] Kupyura yordamchisi jamini to'g'ri hisoblaydi

## T-37 · Kassa: sotuv, to'lov oynasi va skaner · 12.01

**Maqsad:** prototipni haqiqiy API'ga ulash — haqiqiy sotuv. API — `POST /api/sales`, `GET /api/pos/catalog`, `GET /products/by-barcode/:barcode`, qoidalar — `arxitektura.md` 7.6.

1. **Katalog:** `GET /pos/catalog?branchId=` — bir marta yuklanadi, 60 soniyada yangilanadi. Qidiruv shu ro'yxatda (lokal, tez).
2. **Skaner** (`features/scanner/useBarcodeScanner`): skaner — klaviatura; belgilar 50 ms dan tez kelib `Enter` bilan tugasa — bu skaner. Kod avval lokal katalogda, topilmasa `by-barcode` orqali; topilmasa — ovozli signal va "Tovar topilmadi: 4780…". Qidiruv maydonida turganda ham, boshqa joyda turganda ham ishlaydi (lekin to'lov oynasi ochiq bo'lsa — yo'q).
3. **Mijoz** (`F4`): `CustomerSelect` (o'zingizning T-22) — qidiruv, mijozning qarzi va limiti ko'rinadi; ro'yxatda yo'q bo'lsa — shu yerda qo'shish (ism, telefon).
4. **Chegirma:** summa yoki % bilan; sabab majburiy; kassir uchun chegara oldindan ko'rsatiladi ("≤ 5% = 4 999 so'm").
5. **To'lov oynasi** (`F8`):
   - katta jami summa;
   - usullar: Naqd, Karta, O'tkazma, Qarzga — har biri uchun summa maydoni; bitta usul bosilsa — butun summa shunga;
   - naqd uchun tez tugmalar: "Aniq", va yaxlitlangan summalar (masalan, jami 73 500 → 75 000, 80 000, 100 000); **qaytim** katta harflar bilan;
   - "Qarzga" — mijozsiz bloklangan ("Mijoz tanlang");
   - qolgan summa nol bo'lmaguncha "Tasdiqlash" bloklangan;
   - `Enter` — tasdiqlash.
6. **Idempotentlik:** to'lov oynasi ochilganda `crypto.randomUUID()` → `Idempotency-Key`. Xato yoki tarmoq uzilishida **o'sha kalit** bilan qayta yuboriladi (yangi kalit emas!) — dublikat bo'lmaydi. Oyna yopilib qayta ochilsagina yangi kalit.
7. **Xatolar:** `INSUFFICIENT_STOCK` → savatchada o'sha qatorlar qizil, "bor: 2"; `DEBT_LIMIT_EXCEEDED`, `DISCOUNT_NOT_ALLOWED`, `PAYMENT_MISMATCH` — oynada tushunarli matn; tarmoq xatosi → "Internet yo'q. Qayta urinish" (savatcha saqlanadi).
8. Muvaffaqiyat → chek (T-38), savatcha tozalanadi, qidiruvga fokus.

**Qabul mezoni**

- [ ] Skaner bilan tovar 1 soniyada savatchada; noma'lum kod — signal va xabar
- [ ] Aralash to'lov va qaytim to'g'ri; qarzga — faqat mijoz bilan
- [ ] Tarmoq uzilib qayta bosilganda ikkinchi sotuv yaratilmaydi (DevTools → Offline bilan sinang)
- [ ] Butun sotuvni sichqonchasiz qilish mumkin

## T-38 · Chek chop etish va sotuvlar tarixi · 13.01

**Maqsad:** chek chiqadi, kassir o'z sotuvlarini ko'radi. API — `api.md` 4.7 (sotuvlar, chek), dizayn — T-23.

1. **`features/receipt/`:** `Receipt` ma'lumotidan HTML chek (58 yoki 80 mm, `@page { size: 80mm auto; margin: 0 }`) → yashirin `iframe` → `print()`. Chekda: do'kon, filial, №, sana, kassir, tovarlar, chegirma, jami, to'lovlar, qaytim, (qarzga bo'lsa) mijoz va umumiy qarzi, pastki matn. F-2 dagi `features/payments/receipt.ts` — tayyor namuna.
2. Sotuvdan keyin chek avtomatik chiqadi (sozlama: "Chekni avtomatik chop etish" — kassa header'ida, `localStorage`).
3. **`/sales`:** ro'yxat — №, vaqt, kassir, mijoz, tovarlar soni, summa, qaytarilgan; filtrlar (sana, smena, kassir, chek raqami); CASHIER — faqat o'z smenalari.
4. **`/sales/:id`:** chek ko'rinishi, "Chekni qayta chop etish", "Qaytarish" tugmasi (T-52).

**Qabul mezoni**

- [ ] Chek 80 mm va 58 mm da to'g'ri chiqadi (PDF'ga chop etib tekshiring)
- [ ] Kassir chek raqami bo'yicha sotuvni topib, qayta chop eta oladi
- [ ] Kassir boshqalarning sotuvini ko'rmaydi

## T-52 · Qaytarish ekrani · 20.01

**Maqsad:** xaridor tovarni qaytaradi. API — `api.md` 4.7 (qaytarish), qoidalar — `arxitektura.md` 7.7.

1. `/sales/:id` → "Qaytarish": har qatorda qaytariladigan miqdor (≤ sotilgan − qaytarilgan; kg uchun kasr), "Hammasini" tugmasi.
2. Qaytariladigan summa ekranda hisoblanadi (chegirma ulushi bilan — backend formulasi bilan bir xil; serverdan kelgan javob asosiy).
3. Usul: Naqd, Karta, O'tkazma, "Qarzidan ayirish" (sotuvda mijoz bo'lsa); sabab (tayyor variantlar + o'zi yozish).
4. `Idempotency-Key` — T-37 dagidek. Xatolar: `RETURN_EXCEEDS_SOLD`, `RETURN_PERIOD_EXPIRED` ("Kassir faqat joriy smenadagi sotuvni qaytara oladi. Menejerni chaqiring"), `SHIFT_REQUIRED`.
5. Muvaffaqiyat → qaytarish cheki chop etiladi.

**Qabul mezoni**

- [ ] Qisman va to'liq qaytarish ishlaydi, chek chiqadi
- [ ] Ekrandagi summa server javobi bilan bir xil
- [ ] Ruxsat yo'q holatlarda kassirga nima qilish kerakligi yoziladi

## T-64 · Kassada buyurtmani topshirish va smena hisoboti · 27.01

**Maqsad:** onlayn buyurtma kassada to'lanib topshiriladi; kassir smena hisobotini ko'radi. API — `POST /api/orders/:id/complete` (T-59), `GET /api/shifts/:id/report` (T-60).

1. `/pos?orderId=…` (Buyurtmalar sahifasidan — Dalerjon T-62): savatcha o'rniga buyurtma ko'rinishi — xaridor, tovarlar, yetkazish narxi, jami (o'zgartirib bo'lmaydi).
2. To'lov oynasi — T-37 dagi, lekin "Qarzga" yo'q; `Idempotency-Key` bilan `/complete` → chek (sotuv `ONLINE`) → buyurtmalar sahifasiga qaytish.
3. **Smena hisoboti:** header'da "Smena hisoboti" — `ShiftReport` (usullar bo'yicha sotuv, qaytarish, qarz to'lovlari, naqd xarajatlar, kutilgan naqd); chop etish (chek formatida — X-hisobot).

**Qabul mezoni**

- [ ] Buyurtma kassada to'lanadi, chek chiqadi, buyurtma "Topshirildi"
- [ ] Smena hisoboti yopishdagi raqamlar bilan bir xil
- [ ] Hisobot chek printerida chop etiladi

## T-76 · Xatolarni tuzatish: kassa ekrani · 31.01

1. QA va Nurmuhammad (T-67) ro'yxatidagi kassa xatolari: avval kritik, keyin yuqori. Sotuv yoki chek noto'g'ri chiqadigan xato — kritik.
2. Har tuzatish — alohida PR (`fix/T-76-...`), skrinshot yoki video bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Haqiqiy USB skaner va chek printeri bilan (pilotdan oldin) sinalgan

---

## Eslatmalar

- Siz Umidjonning juftisiz. Umumiy komponentlar (T-22) 28.12 dan sizda: `CustomerSelect`, `MoneyInput`, `QuantityInput` ni eng ko'p o'zingiz ishlatasiz, lekin butun frontend ham kutyapti — `format.ts` va inputlarni birinchi bering.
- Kassa ekraniga tegadigan har PR'ni siz ham ko'rasiz.
- Skaner yo'q bo'lsa: telefon ilovasi (masalan, "Barcode to PC") yoki klaviaturada tez yozib `Enter` — sinash uchun yetadi.
