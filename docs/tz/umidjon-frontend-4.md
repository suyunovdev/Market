# TZ: Umidjon — Frontend-4

| | |
| --- | --- |
| **Rol** | Frontend: xarajatlar; hisobotlar va dashboard |
| **Papkalar** | `pages/expenses/`, `pages/reports/`, `pages/dashboard/` |
| **Review juftligi** | Niginaxon |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 5, 7.8–7.10-bo'limlar; [api.md](../api.md) — 1, 2, 3, 4.8–4.11 |

Dashboard va hisobotlar — do'kon egasi har kuni ochadigan sahifa: raqamlar aniq va bir qarashda tushunarli bo'lishi kerak.

> **28.12 dagi taqsimot:** T-22 Niginaxonga, T-39 va T-53 Jahongirga o'tdi. Sizda T-54, T-65, T-66 va T-77 qoldi.

## Tasklar

| ID | Task | Muddat | Kimdan kutasiz |
| --- | --- | --- | --- |
| T-54 | Xarajatlar sahifasi | 17.01 | Jahongir (T-47, kontrakt 14.01) |
| T-65 | Hisobotlar sahifasi | 22.01 | Jahongir (T-48, kontrakt 15.01), Nurmuhammad (T-40) |
| T-66 | Dashboard | 26.01 | Jahongir (T-61, kontrakt 21.01), Nurmuhammad (T-40) |
| T-77 | Xatolarni tuzatish: mijoz, xarajat, hisobot, dashboard | 31.01 | QA ro'yxati |

---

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

- Siz Niginaxonning juftisiz: uning kassa ekrani va umumiy komponentlari (T-22) kodini tushunib turing — sahifalaringizda o'sha komponentlarni ishlatasiz.
