# TZ: Umidjon — Frontend-4

| | |
| --- | --- |
| **Rol** | Frontend: umumiy komponentlar; mijozlar va qarz daftar; yetkazib beruvchilar; xarajatlar; hisobotlar va dashboard |
| **Papkalar** | `components/`, `lib/format.ts`, `lib/labels.ts` (birga Dalerjon bilan), `pages/customers/`, `pages/suppliers/`, `pages/expenses/`, `pages/reports/`, `pages/dashboard/`, `pages/dev/` |
| **Review juftligi** | Niginaxon |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.8–7.10-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.8–4.11 |

Siz yozgan komponentlarni butun frontend ishlatadi — ular bir marta yaxshi yozilsa, hamma sahifa bir xil va to'g'ri ishlaydi. Dashboard va hisobotlar esa — do'kon egasi har kuni ochadigan sahifa: raqamlar aniq va bir qarashda tushunarli bo'lishi kerak.

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-22 | Umumiy komponentlar | 28.12 | Nurmuhammad (T-09) |
| T-39 | Mijozlar va yetkazib beruvchilar sahifalari | 08.01 | Jahongir (T-28, kontrakt 31.12), Nurmuhammad (T-24) |
| T-53 | Mijoz kartasi: qarz daftar va to'lov | 14.01 | Jahongir (T-35, kontrakt 08.01) |
| T-54 | Xarajatlar sahifasi | 17.01 | Jahongir (T-47, kontrakt 14.01) |
| T-65 | Hisobotlar sahifasi | 22.01 | Jahongir (T-48, kontrakt 15.01), Nurmuhammad (T-40) |
| T-66 | Dashboard | 26.01 | Jahongir (T-61, kontrakt 21.01), Nurmuhammad (T-40) |
| T-77 | Xatolarni tuzatish: mijoz, xarajat, hisobot, dashboard | 31.01 | QA ro'yxati |

---

## T-22 · Umumiy komponentlar · 28.12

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

**Qayerdan boshlash:** `format.ts` va uning testlari — 24.12 gacha (boshqalar darhol ishlatadi). Keyin inputlar, keyin Select'lar.

**Qabul mezoni**

- [ ] Komponentlar vitrinda hamma holati bilan ko'rinadi
- [ ] Pul, miqdor va telefon formatlari testlangan
- [ ] `PhoneInput` paste qilingan har xil yozuvni to'g'ri saqlaydi (test)
- [ ] Komponentlarda rang kodi yo'q — faqat tema tokenlari

## T-39 · Mijozlar va yetkazib beruvchilar sahifalari · 08.01

**Maqsad:** mijozlar ro'yxati (qarz bilan) va yetkazib beruvchilar. API — `api.md` 4.8, 4.9 (T-28), dizayn — T-24.

1. **`/customers`:** jadval — ism, telefon, qarz (qizil, katta birinchi bo'lishi mumkin), limit, holat; qidiruv; "Faqat qarzdorlar" filtri; ostida jami qarz. Qo'shish va tahrir — drawer (`debtLimit` maydoni CASHIER'ga ko'rinmaydi; "Limitsiz" / "Qarzga bermaslik" / summa).
2. **`/suppliers`:** jadval — nom, telefon, bizning qarzimiz; qo'shish va tahrir.
3. Qator bosilsa — kartaga o'tadi (T-53).

**Qabul mezoni**

- [ ] Mijoz va yetkazib beruvchi qo'shiladi va topiladi
- [ ] Qarz ro'yxatda ko'rinadi, jami to'g'ri
- [ ] Kassir qarz limitini ko'rmaydi va o'zgartira olmaydi

## T-53 · Mijoz kartasi: qarz daftar va to'lov · 14.01

**Maqsad:** "qarz daftar" — kim qachon qancha olgan va to'lagan. API — `api.md` 4.8 (ledger, payments — T-35).

1. **`/customers/:id`:** yuqorida — ism, telefon (qo'ng'iroq), qarz (katta), limit; tablar:
   - **Qarz daftar:** sana, nima (sotuv — chek raqami bosilsa ochiladi; qaytarish; to'lov), summa (+ qizil / − yashil), qoldiq; davr filtri;
   - **Xaridlar:** shu mijozning cheklari (`GET /sales?customerId=`).
2. **"Qarz to'lovi"** tugmasi: summa ("Hammasi" tugmasi bilan), usul, izoh; `Idempotency-Key` (oyna ochilganda yaratiladi, qayta urinishda o'sha); naqd va smena yo'q → `SHIFT_REQUIRED` → "Avval kassada smenani oching". Muvaffaqiyat → kichik chek (ixtiyoriy chop etish) va yangi qarz.
3. **`/suppliers/:id`:** daftar (kirimlar + to'lovlar) va "To'lov" (OWNER, MANAGER; "Kassadan naqd" belgisi).

**Qabul mezoni**

- [ ] Daftardagi oxirgi qoldiq kartadagi qarzga teng
- [ ] Qarz to'lovi qabul qilinadi, ikki marta bosilsa ikkita yozilmaydi
- [ ] Yetkazib beruvchiga to'lov qilinadi va daftarda ko'rinadi

## T-54 · Xarajatlar sahifasi · 17.01

**Maqsad:** do'kon xarajatlarini yozish. API — `api.md` 4.10 (T-47).

1. **`/expenses`:** jadval — sana, toifa, summa, usul, filial, kim yozdi, izoh; davr va toifa filtrlari; ostida jami va toifalar bo'yicha (kichik doiraviy yoki ustunli diagramma).
2. Qo'shish: toifa, summa, usul, sana, izoh, "Kassadan naqd" (`fromShift`). CASHIER uchun — faqat naqd va kassadan (boshqa maydonlar yashirin).
3. Bekor qilish (OWNER) — sabab bilan; bekor qilingan qator chizilgan holda ("Bekor qilinganlarni ko'rsatish" filtri bilan).
4. Toifalar — sahifa ichida kichik modal.

**Qabul mezoni**

- [ ] Xarajat qo'shiladi, filtr va jami to'g'ri
- [ ] Kassir faqat smenasidan naqd xarajat qo'sha oladi
- [ ] Bekor qilingan xarajat jamiga kirmaydi

## T-65 · Hisobotlar sahifasi · 22.01

**Maqsad:** ega savdo, foyda va qoldiqni ko'radi. API — `api.md` 4.11 (T-48), dizayn — T-40.

1. **`/reports`** — tablar, har birida `DateRangeFilter` va filial (`useBranch()`, "Hamma filiallar" bilan) va "Excel'ga yuklab olish":
   - **Savdo:** kunlik jadval + chiziqli grafik (`recharts`), ostida jami;
   - **Top tovarlar:** summa yoki miqdor bo'yicha, 20 ta;
   - **Foyda** (faqat OWNER): tushum, tannarx, yalpi foyda, xarajatlar, sof foyda — kartalar va kunlik grafik;
   - **Kam qolgan:** tovar, filial, qoldiq, chegara;
   - **Qarzdorlar:** mijoz, qarz, oxirgi qarz va to'lov sanasi.
2. Grafik ranglari — tema tokenlaridan; summalar `formatMoney`.
3. Excel yuklab olish — `blob` orqali, fayl nomi serverdagidek.

**Qabul mezoni**

- [ ] Har tab ma'lumoti va Excel fayli bir xil raqam beradi
- [ ] Menejer "Foyda" tabini ko'rmaydi
- [ ] Davr va filial o'zgarganda ma'lumot yangilanadi

## T-66 · Dashboard · 26.01

**Maqsad:** ega ilovani ochganda bir qarashda hamma narsa. API — `GET /api/dashboard` (T-61), dizayn — T-40.

1. **`/dashboard`:** bugungi kartalar (savdo, cheklar, o'rtacha chek, foyda — faqat OWNER), 7 kunlik grafik, top 5 tovar, ogohlantirishlar (kam qolgan tovarlar soni → `/stock?lowStock=true`; yangi buyurtmalar → `/orders`; mijozlar qarzi → `/customers?hasDebt=true`), ochiq smenalar.
2. 60 soniyada o'zi yangilanadi. Filial — `useBranch()`.
3. Yangi do'kon (hali sotuv yo'q) uchun bo'sh holat: "Boshlash uchun: 1) tovar qo'shing 2) kirim qiling 3) kassada soting" — havolalar bilan.
4. Telefon ekranida ham o'qiladi (kartalar ustma-ust).

**Qabul mezoni**

- [ ] Dashboard raqamlari hisobotlar bilan bir xil
- [ ] Yangi do'konda yo'riqnoma ko'rinadi
- [ ] 375 px kenglikda buzilmaydi

## T-77 · Xatolarni tuzatish: mijoz, xarajat, hisobot, dashboard · 31.01

1. QA va Nurmuhammad (T-67) ro'yxatidagi sizning sahifalaringiz va komponentlaringizga oid xatolar: avval kritik, keyin yuqori.
2. Har tuzatish — alohida PR (`fix/T-77-...`), skrinshot bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Umumiy komponentdagi tuzatish boshqa sahifalarni buzmagan (vitrin sahifasida tekshirilgan)

---

## Eslatmalar

- T-22 — butun frontend kutyapti. Kechiksa, 26.12 da Dalerjonga ayting.
- Siz Niginaxonning juftisiz: kassa ekrani sizning komponentlaringizni eng ko'p ishlatadi — uning kodini tushunib turing.
