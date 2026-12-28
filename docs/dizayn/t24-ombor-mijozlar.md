# T-24 · Ombor, kirim va mijozlar ekranlari

**Kim uchun:** Husanjon (T-29 — ombor/kirim backend), Jahongir (T-39 — mijozlar/yetkazib beruvchi backend)
**Bog'liq:** oqimlar va umumiy qoidalar — [wireframe/README.md](./wireframe/README.md), API — `docs/api.md` 4.5–4.9.
**Figma yo'q:** sxemalar matn (monospace), maydonlar `docs/api.md` dagi nomlar bilan.
**Komponentlar (AntD):** Table, Drawer, Modal, Form, Input, InputNumber, Select, DatePicker, Tabs, Badge, Tag, Progress, Statistic, Alert, Popconfirm, message.

## Umumiy qoidalar

- Har ekranda **4 holat**: yuklanmoqda, bo'sh, xato, ma'lumot.
- Rol qoidasi: kassir (C) `costPrice` va `value` ni **ko'rmaydi** — API `null` qaytaradi, ustun butunlay yashiriladi.
- Pul: `1 026 000 so'm` (bo'sh joy bilan). Miqdor birlik bilan: `2 kg`, `3 dona`. Sana: `28.12.2026 14:30`.
- Ranglar hozircha AntD semantik tokenlari bilan (T-09 tayyor bo'lgach almashtiriladi): `+` → `colorSuccess`, `−` → `colorError`, `0` → `colorTextSecondary`, "Kam qoldi" → `colorWarning`. Kontrast WCAG AA.
- Xato ko'rinishi: maydon tagida (validatsiya) yoki forma tepasida `Alert` (server xatosi, `api.md` dagi `code` bilan).

---

## 1 · Tovarlar jadvali + drawer (`/products`)

API: `GET /api/products`, `POST/PATCH /api/products/:id`, `POST .../generate-barcode`, `POST/DELETE .../image`.
Komponentlar: `Table` (server sahifalash), `Drawer` (kengligi 480 px), `Form`, `Upload` (rasm).

```text
+--------------------------------------------------------------------------+
| Tovarlar                                         [ + Yangi tovar ]        |
| [ Qidiruv: nom / shtrix-kod / artikul ] [ Toifa ▾ ] [ Filial ▾ ]         |
| [ ] Faqat kam qolgan     [ ] Faqat nofaol                                |
|                                                                          |
| Nom            Shtrix-kod     Toifa     Narx      Qoldiq   Holat   ⋮     |
| Sut 1 L        4780...0012    Ichimlik  12 000    24 dona  Faol   ⋮     |
| Non            4780...0034    Non       4 000 ●   0 dona   Faol   ⋮     |
|                                     ▲ kam qoldi (minStock = 5)           |
+--------------------------------------------------------------------------+

DRAWER (yangi / tahrirlash):
+----------------------------------+
| Tovar tahrirlash            [✕]  |
| Nomi *            [ Sut 1 L    ] |
| Toifa             [ Ichimlik ▾ ] |
| Birlik *          [ dona ▾ ]     |
| Sotuv narxi *     [ 12 000     ] |
| Min. qoldiq       [ 5          ] |
| Shtrix-kod        [ 4780...   ] [ Yaratish ] |
| [ ] Onlayn vitrinada ko'rsatish  |
| Rasm              [ Yuklash ] ▭  |
|                     [ Bekor ] [ Saqlash ] |
+----------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadvalda 8 qatorli skelet; drawer saqlashda "Saqlanmoqda…" |
| **Bo'sh** | "Hali tovar yo'q — [Birinchi tovarni qo'shish]"; qidiruv bo'sh: "Topilmadi — qidiruvni o'zgartiring" |
| **Xato** | "Nomi majburiy", "Narx 0 dan katta bo'lsin", shtrix-kod takrori — `409` → "Bu shtrix-kod boshqa tovarda bor"; rasm katta — "Fayl 2 MB dan oshmasin" |
| **Ma'lumot** | Jadval, "Kam qoldi" belgisi (qoldiq ≤ `minStock`), drawer to'ldirilgan; nofaol tovar kulrang qatorda |

Eslatma: tovar o'chirilmaydi — `isActive = false` (nofaol). Narx o'zgarsa audit yoziladi (API).

---

## 2 · Kirim hujjati (`/receipts/new`, `/receipts/:id`)

API: `POST /api/receipts` (DRAFT), `PUT /api/receipts/:id`, `POST /api/receipts/:id/post`, `POST /api/receipts/:id/cancel`.
Komponentlar: `Table` (tahrirlanadigan qatorlar), `Select` (tovar qidiruvi), `InputNumber`, `Statistic` (jami), `Tag` (holat).

```text
+--------------------------------------------------------------------------+
| <- Kirim hujjati #128                 [ Qoralama ]           [✕ Bekor]   |
| Filial        [ Asosiy filial ▾ ]                                        |
| Yetkazib beruvchi [ "Sut Prod" ▾ ]   (+ yangi)                           |
| Izoh          [ Kechki partiya          ]                                |
|                                                                          |
| Tovar          Miqdor   Birlik   Tannarx    Summa          ✕             |
| Sut 1 L         [ 10 ]   dona    [ 1 000 ]  10 000 so'm    ✕             |
| Sut 1 L         [ 10 ]   dona    [ 2 000 ]  20 000 so'm    ✕             |
| Olma            [ 1,255] kg      [ 8 000 ]  10 040 so'm    ✕             |
| [ + Qator qo'shish ]                                                     |
|                                       Jami: 40 040 so'm (3 qator)        |
|                        [ Qoralamani saqlash ]  [ O'tkazish (POST) ]      |
+--------------------------------------------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Sarlavha va qatorlar skeleti; o'tkazishda tugma "O'tkazilmoqda…" (ikki marta bosilmaydi) |
| **Bo'sh** | Yangi hujjat: 1 bo'sh qator, jami `0 so'm`; ro'yxat bo'sh: "Hali kirim yo'q — [Kirim kiritish]" |
| **Xato** | "Miqdor 0 dan katta", "Tannarx 0 yoki undan katta", "Tovar tanlanmagan"; o'tkazilgan hujjatni tahrirlash — `422 DOCUMENT_NOT_DRAFT` → "Hujjat allaqachon o'tkazilgan, o'zgartirib bo'lmaydi" |
| **Ma'lumot** | O'tkazilgan: barcha maydonlar o'qish uchun yopiq, `Tag` "O'tkazilgan", faqat [Chop etish] qoladi |

Eslatma: o'rtacha tannarx (10 × 1 000 + 10 × 2 000 → 1 500) serverda hisoblanadi, ekranda ko'rsatilmaydi; kg tovar 3 xona aniqlikda (`1,255 kg`).

---

## 3 · Qoldiq (`/stock`)

API: `GET /api/stock?branchId=&search=&categoryId=&lowStock=` → `StockRow[]` + `totals.value` (faqat O).
Komponentlar: `Table`, `Statistic`, `Tag`, `Alert`.

```text
+--------------------------------------------------------------------------+
| Qoldiq · Asosiy filial          Ombor qiymati: 4 120 000 so'm (faqat O)  |
| [ Qidiruv ] [ Toifa ▾ ] [ Filial ▾ ]   [ ] Faqat kam qolgan              |
|                                                                          |
| Tovar           Qoldiq      Min.    Holat          Tannarx     Qiymat    |
| Sut 1 L         24 dona     10      Yetarli        9 500       228 000   |
| Non             0 dona      5       ⚠ Kam qoldi    3 100       0         |
| Olma            1,25 kg     5 kg    ⚠ Kam qoldi    8 000       10 000    |
| Coca-Cola       10 dona     4       Yetarli        — (kassir)  —         |
+--------------------------------------------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadval skeleti; jami joyida "—" |
| **Bo'sh** | "Bu filialda hali qoldiq yo'q — kirim kiritilgach paydo bo'ladi"; filtr bo'sh: "Kam qolgan tovar yo'q 👍" |
| **Xato** | "Qoldiqni yuklab bo'lmadi — [Qayta urinish]" |
| **Ma'lumot** | Jadval; `Tag` yashil "Yetarli" / sariq "⚠ Kam qoldi" (qoldiq ≤ `minStock`), 0 qoldiq — qizil "Tugagan" |

---

## 4 · Harakatlar tarixi (`/stock/movements`)

API: `GET /api/stock/movements?branchId=&productId=&type=&from=&to=` (yangisi birinchi).
Komponentlar: `Table`, `DatePicker.RangePicker`, `Select`, `Tag`.

```text
+--------------------------------------------------------------------------+
| Ombor harakatlari                                                        |
| [ Sana oralig'i ] [ Tovar ▾ ] [ Tur ▾: hammasi / kirim / sotuv /         |
|                              qaytarish / hisobdan chiqarish / inventarizatsiya / ko'chirish ] |
| Sana          Tovar      Tur             Miqdor   Hujjat      Kimi       |
| 28.12 14:30   Sut 1 L    Kirim           +20      Kirim #128 Aziz       |
| 28.12 12:10   Sut 1 L    Sotuv           −2       Chek #341  Aziz       |
| 27.12 18:02   Non        Inventarizatsiya −1     Inv #7     Dilnoza    |
|                                             1–20 / 543        [ < > ]   |
+--------------------------------------------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadval skeleti |
| **Bo'sh** | "Bu davrda harakat yo'q — sanani kengaytiring"; tovar tanlansa: "Bu tovarga hali harakat yo'q" |
| **Xato** | "Sana boshidan keyin bo'lsin"; "Yuklab bo'lmadi — [Qayta urinish]" |
| **Ma'lumot** | Ro'yxat + tur `Tag` bilan; `+` yashil, `−` qizil; hujjat raqami bosilsa — o'sha hujjatga o'tadi |

---

## 5 · Inventarizatsiya (`/inventories/:id`) — **farq bir qarashda**

API: `POST /api/inventories`, `GET /api/inventories/:id` (`currentQty`), `PATCH .../items`, `POST .../complete`, `POST .../cancel`.
Komponentlar: `Progress`, `Table` (qator ichida `InputNumber`), `Tag`, `Statistic`.

```text
+--------------------------------------------------------------------------+
| <- Inventarizatsiya #7 · Asosiy filial      [ Qoralama ]                 |
| Sanaldi: 12 / 20  [███████████░░░░░░░░] 60%      Farqli qator: 3          |
| [ ] Faqat sanalmaganlar                                                  |
|                                                                          |
| Tovar       Tizim (currentQty)  Sanalgan     Farq          Holat          |
| Sut 1 L     24 dona             [ 22 ]       −2 dona  ▼    🔴 Kam          |
| Non         0 dona              [ 3 ]        +3 dona  ▼    🟢 Ko'p         |
| Olma        1,25 kg             [ 1,25]       0            ⚪ To'g'ri      |
| Coca-Cola   10 dona             [    ]       —            ⚫ Sanalmagan   |
|                                         [ Qoralamani saqlash ]            |
|                     [ Bekor qilish ]  [ Yakunlash (farqlarni qoldiqqa) ] |
+--------------------------------------------------------------------------+
```

- **Farq = sanalgan − tizim**: `+` yashil (`colorSuccess`), `−` qizil (`colorError`), `0` kulrang. Farq yonida ▲/▼ belgi ham qo'yiladi (rang ko'rmaydiganlar uchun).
- Sanalmagan qatorda farq `—` (hali sanalmagan), yakunlashda ular o'zgarmaydi.
- Yakunlash — faqat O, M (`POST complete`), `Popconfirm`: "Farqlar qoldiqqa yozilsinmi?".

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Sarlavha + progress skeleti; saqlashda "Saqlanmoqda…" |
| **Bo'sh** | "Bu filialda sanash uchun tovar yo'q"; hammasi sanalgan: "Barcha tovar sanaldi — yakunlash mumkin" |
| **Xato** | "Sanalgan miqdor manfiy bo'lmasin"; `PATCH` xatosi — qator ustida qizil `Alert`; yakunlash `403` — "Yakunlash faqat egasi/menejerga" |
| **Ma'lumot** | Progress, farq ustuni rangli, yakunlangan inventarizatsiya — o'qish uchun (maydonlar yopiq), `Tag` "Yakunlangan" |

---

## 6 · Hisobdan chiqarish (`/write-offs/new`, `/write-offs`)

API: `GET /api/write-offs`, `POST /api/write-offs` (`{ branchId, reason, items: [{ productId, quantity }] }`).
Komponentlar: `Form`, `Select`, `Table`, `InputNumber`, `Modal`, `Popconfirm`.

```text
+--------------------------------------------------------------------------+
| <- Hisobdan chiqarish · Asosiy filial                                    |
| Sabab *     [ Buzilgan ▾ ]   (Buzilgan / Yaroqlilik muddati / Yo'qolgan /|
|                               Boshqa)                                    |
| Izoh        [ 3 quti sindi            ]                                  |
|                                                                          |
| Tovar        Qoldiq     Miqdor          ✕                                |
| Sut 1 L      24 dona    [ 3 ]           ✕                                |
| [ + Qator ]                         Jami: 3 dona                         |
|                                   [ Bekor ]  [ Hisobdan chiqarish ]      |
+--------------------------------------------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Ro'yxat skeleti; saqlashda tugma "Saqlanmoqda…" |
| **Bo'sh** | Ro'yxat: "Hali hisobdan chiqarish yo'q"; yangi formada 1 bo'sh qator |
| **Xato** | "Miqdor qoldiqdan ko'p emas (24 dona)"; "Sabab tanlanmagan"; "Boshqa" tanlansa izoh majburiy |
| **Ma'lumot** | Ro'yxat: sana, sabab, qator soni, kim yozdi; hujjat ochilsa — qatorlar o'qish uchun |

---

## 7 · Mijozlar ro'yxati (`/customers`)

API: `GET /api/customers?search=&hasDebt=` → `Customer[]` + `totals: { debt }`; `POST /api/customers`.
Komponentlar: `Table`, `Input`, `Checkbox`, `Drawer` (yangi mijoz), `Statistic`, `Tag`.

```text
+--------------------------------------------------------------------------+
| Mijozlar · Jami qarz: 1 250 000 so'm              [ + Mijoz qo'shish ]   |
| [ Qidiruv: ism yoki telefon        ]   [ ] Qarzi bor                    |
|                                                                          |
| Ism             Telefon            Qarz          Limit        ⋮          |
| Aziza Karimova  +998 90 123 45 67  450 000 / 1 000 000 ▓▓▓░░  ⋮          |
| Botir Ali       +998 91 222 33 44  0 (Qarzsiz)  —             ⋮          |
| Sardor T.       +998 93 555 11 22  800 000 / 800 000 ▓▓▓▓▓ ⚠  ⋮          |
+--------------------------------------------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadval skeleti; jami qarz "—" |
| **Bo'sh** | "Hali mijoz yo'q — [Birinchi mijozni qo'shish]"; filtr bo'sh: "Qarzi bor mijoz yo'q" |
| **Xato** | "Telefon formati: +998 90 123 45 67"; takror telefon — `409` → "Bu telefon bilan mijoz allaqachon bor"; kassirga limit maydoni ko'rinmaydi |
| **Ma'lumot** | Qarz/limit nisbati `Progress` bilan; limitga yetgan — qizil `⚠ Limit to'ldi`; qarz 0 — "Qarzsiz" |

## 8 · Mijoz kartasi va qarz daftari (`/customers/:id`)

API: `GET /api/customers/:id` (balans), `GET /api/customers/:id/ledger?from=&to=`, `GET .../payments`, `PATCH /api/customers/:id`.
Komponentlar: `Tabs` (Daftar / To'lovlar / Sotuvlar), `Table`, `DatePicker.RangePicker`, `Statistic`, `Button`.

```text
+--------------------------------------------------------------------------+
| <- Mijozlar        Aziza Karimova          [ Tahrirlash ]                |
| +998 90 123 45 67 · Qarz: 450 000 so'm · Limit: 1 000 000 so'm           |
| [ ▓▓▓▓░░░░░░ 45% ]                       [ Qarzni to'lash ]              |
| [ Daftar ] [ To'lovlar ] [ Sotuvlar ]                                    |
| [ Sana oralig'i ]                                                        |
| Sana        Hujjat        Tur        Summa      O'zgarish   Qoldiq       |
| 28.12 14:30 Sotuv #341   Qarzga      80 000    −80 000 →   450 000       |
| 26.12 11:00 To'lov #12   Naqd        50 000    +50 000 →   370 000       |
| 25.12 16:20 Qaytarish #9 Qarzdan     20 000    +20 000 →   320 000       |
+--------------------------------------------------------------------------+
```

- Daftarda `+` (qarz kamaydi) yashil, `−` (qarz oshdi) qizil; har qatorda **amaldan keyingi qoldiq** (`→ 450 000`) — muvozanat shu bilan tekshiriladi.

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Sarlavha + jadval skeleti |
| **Bo'sh** | "Bu mijoz hali xarid qilmagan"; qarzi 0: "Qarzi yo'q"; daftar bo'sh: "Bu davrda yozuv yo'q" |
| **Xato** | "Mijoz topilmadi (404) — [Ro'yxatga qaytish]"; "Limit 0 dan kichik bo'lmasin" (`403` kassir o'zgartirsa) |
| **Ma'lumot** | Qarz, limit, `Progress`; daftar yozuvlari va har biri yonida qoldiq |

## 9 · Qarz to'lovi oynasi (Modal)

API: `POST /api/customers/:id/payments` — `Idempotency-Key` majburiy; `{ branchId, amount, method, note? }`.
Komponentlar: `Modal`, `Form`, `InputNumber`, `Select`, `Radio`, `Alert`, `message`.

```text
+------------------------------------+
| Qarzni to'lash                 [✕] |
| Aziza Karimova · Qarz: 450 000     |
| Summa *        [ 100 000        ]  |
| Usul *         (●) Naqd  ( ) Karta ( ) O'tkazma |
| Izoh           [                  ] |
| [ ] Ochiq smenaga qo'shish (kassa)  |
|        [ Bekor ]  [ To'lash ]      |
+------------------------------------+
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | "To'lanmoqda…" — tugma bloklangan (ikki marta bosilmaydi) |
| **Bo'sh** | Summa maydoni bo'sh, ostida "Qarz: 450 000 so'm"; "Hammasini to'lash" havolasi |
| **Xato** | "Summa 0 dan katta", "Summa qarzdan ko'p (450 000)"; takror yuborish — bir xil `Idempotency-Key`, server ikkinchi to'lov yaratmaydi |
| **Ma'lumot** | Muvaffaqiyat: oyna yopiladi, `message.success("To'lov qabul qilindi")`, karta qarzi va daftar yangilanadi |

## 10 · Yetkazib beruvchilar (`/suppliers`, `/suppliers/:id`)

API: `GET/POST/PATCH /api/suppliers`, `GET .../ledger` (kirim `+`, to'lov `−`), `POST .../payments` (faqat O, M).
Komponentlar: `Table`, `Drawer`, `Modal`, `Tabs`, `Tag`, `Statistic`.

```text
+--------------------------------------------------------------------------+
| Yetkazib beruvchilar · Bizning qarz: 2 300 000     [ + Qo'shish ]        |
| [ Qidiruv ]  [ ] Qarzi bor   [ ] Nofaollarni ham                        |
| Nomi        Telefon           Biz qarzdormiz   ⋮                        |
| Sut Prod    +998 71 200 00 10 1 200 000        ⋮                        |
| Non Uy      +998 71 200 00 20 0 (Qarz yo'q)    ⋮                        |
+--------------------------------------------------------------------------+
   KARTA: [ Daftar ] [ Kirimlar ] [ To'lovlar ]
   Sana     Hujjat       Tur      Summa       O'zgarish    Qoldiq
   28.12    Kirim #128   Kirim    40 040     +40 040 →    1 200 000
   27.12    To'lov #5    Naqd     500 000    −500 000 →   1 159 960
```

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadval skeleti; karta sarlavhasida "—" |
| **Bo'sh** | "Hali yetkazib beruvchi yo'q — [Qo'shish]"; karta: "Bu yetkazib beruvchiga hali kirim yo'q" |
| **Xato** | "Nomi majburiy"; "Bu nom bilan yetkazib beruvchi bor"; kassir/sotuvchi to'lov qo'sha olmaydi (`403` → "To'lov faqat egasi yoki menejerga") |
| **Ma'lumot** | Bizning qarz (`+` kirim, `−` to'lov), har qatorda amaldan keyingi qoldiq, "Qarz yo'q" yashil `Tag` |

---

## Qabul mezonlari (T-24) — o'zini tekshirish

- [x] Ombor: tovarlar, qoldiq (kam qoldi belgisi bilan), harakatlar tarixi, inventarizatsiya (farq `+/−` rang va ▲/▼ bilan), hisobdan chiqarish
- [x] Kirim: qoralama → o'tkazish → bekor, qatorlar va jami summa, `DRAFT/POSTED/CANCELLED` holatlari
- [x] Mijozlar: ro'yxat (qarz, limit), karta + qarz daftari (har qatorda qoldiq), qarz to'lovi oynasi (`Idempotency-Key`)
- [x] Yetkazib beruvchilar: ro'yxat, karta, daftar, to'lov (O, M)
- [x] Har ekranda 4 holat, AntD komponent nomlari, maydonlar `api.md` bilan bir xil, kassir tannarxni ko'rmaydi

