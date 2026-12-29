# T-23 · Kassa va chek dizayni

> **Egasi:** Niginaxon (FE-3) · **Muddat:** 02.01.2027
> **Asosiy manba:** [arxitektura.md](../arxitektura.md) (5, 7.5–7.7, 8.2), [api.md](../api.md) (4.7), [TZ](../tz/niginaxon-frontend-3.md).
> **Kod:** `PosLayout.tsx` va `pages/pos/` (PR #115), `ShiftPage` / `CloseShiftModal` (PR #116), `receiptHtml.ts` (PR #117), `PaymentModal` (PR #118), `ReturnModal` (PR #119), `OrderCheckoutPanel` / `ShiftReportModal` (PR #120).

---

## 1. Dizayn tamoyillari va tokenlar

- **Tezlik birinchi o'rinda:** kassir sichqonchasiz ishlay olishi shart (skaner + klaviatura).
- **Katta bosish joylari:** asosiy tugmalar ("To'lov (F8)", "Smenani ochish", usul tugmalari) — balandligi **≥ 44 px**.
- **Aniq raqamlar:** barcha pul va miqdorlar `fontVariantNumeric: 'tabular-nums'` va `lib/format.ts` orqali.
- **Ranglar — faqat Ant Design tema tokenlari** (komponentlarda `#...` rang kodi yo'q; kontrast **WCAG AA ≥ 4.5:1**):

| Ma'no | Token | Qayerda |
| --- | --- | --- |
| Asosiy amal / tanlangan | `colorPrimary`, `colorPrimaryBg` | "To'lov (F8)", savatchadagi faol qator, tovar belgisi (`Badge`) |
| Muvaffaqiyat / ochiq / mos | `colorSuccessText`, `Tag color="success"` | Ochiq smena, sotuv qabul qilindi, smena farqi `0` |
| Xato / kamomad / qoldiq yo'q | `colorErrorText`, `Tag color="error"` | Kamomad (manfiy farq), `INSUFFICIENT_STOCK` qatori, "O'chirish" |
| Ogohlantirish / ortiqcha | `colorWarningText`, `Tag color="warning"` | Ortiqcha naqd, qolgan summa ≠ 0, qarz limiti ogohlantirishi |
| Fon va chegaralar | `colorBgContainer`, `colorBgLayout`, `colorBorderSecondary` | Header, panellar, ajratuvchi chiziqlar (`Divider`) |
| Ikkilamchi matn | `colorTextSecondary` | Qoldiq, birlik narxi, yordamchi izohlar |

---

## 2. Asosiy kassa ekrani (`/pos`)

### 2.1 `1366×768` (asosiy noutbuk) va `1920×1080`

- **Layout:** `PosLayout` — to'liq ekran (`100vh`, chap menyusiz). Header balandligi **56 px**.
- **O'lchamlar:**
  - `1366×768`: chap panel — qolgan kenglik (**~966 px**, 5 ta kartochka qatoriga sig'adi); o'ng savatcha paneli — **`400 px`** (`flex: 'none'`).
  - `1920×1080`: chap panel — **`~1480 px`** (7–8 ta kartochka); o'ng savatcha — **`400–440 px`**.
  - `375 px` (telefon): faqat tovarlar paneli + pastda doimiy chiziq (`X xil tovar`, jami, **"Savatcha"** `Button` + `Badge`); savatcha **`Drawer`** (`placement="bottom"`) ichida ochiladi.

```text
+---------------------------------------------------------------------------------+
| [Logo] Market | Filial nomi      | Smena: 09:00 | Smena hisoboti | Kassir | Chiqish |  56px
+-----------------------------------------------------+---------------------------+
| [Qidiruv: Tovar nomi yoki shtrix-kod (F2)         ] | Savatcha        2 xil     |
| (Hammasi) (Non) (Sut) (Meva-sabzavot) (Ichimliklar) | +-----------------------+ |
|                                                     | | Patir non         [x] | |
| +---------+ +---------+ +---------+ +---------+     | | [-] [ 2 ] dona [+]    | |
| | Patir   | | Buxanka | | Olma    | | Coca-   |     | |        8 000 so'm     | |
| | 4 000   | | 3 000   | | 12 000  | | Cola    |     | +-----------------------+ |
| | 40 dona | | 35 dona | | 50,5 kg | | 24 dona |     | | Olma Gold         [x] | |
| +---------+ +---------+ +---------+ +---------+     | | [-] [1,25] kg  [+]    | |
|                                                     | |       15 000 so'm     | |
| [Kartochka / Ro'yxat] almashtirgich (ixtiyoriy)     | +-----------------------+ |
|                                                     |---------------------------|
|                                                     | [Mijoz: Oddiy (F4)      ] |
|                                                     | Chegirma [%|so'm] [  0  ] |
|                                                     | Tovar summasi  23 000 so'm|
|                                                     | JAMI           23 000 so'm|
|                                                     | [     To'lov (F8)       ] | >= 44px
+-----------------------------------------------------+---------------------------+
```

**Tovarlar ko'rinishi (ikki variant):**
1. **Kartochka (`Card`, standart):** `minmax(156px, 1fr)`, nom, narx (`Typography.Text strong`), qoldiq (`formatQty`), savatchada bo'lsa — `Badge` va `colorPrimary` chegara.
2. **Ro'yxat (`Table`, zich rejim):** katta katalogda tez ko'z yugurtirish uchun — ustunlar: `Nomi`, `Shtrix-kod`, `Narx`, `Qoldiq`.

**AntD komponentlar:** `Flex`, `Input`, `Tag.CheckableTag`, `Card` / `Table`, `Badge`, `Button`, `InputNumber`, `Segmented`, `Divider`, `Modal`, `Drawer`, `Tooltip`, `Typography`.

### 2.2 Kg / litr / metr tovar oynasi (`QtyDialog`, `Modal`)

- Donalik tovar (`PIECE`) bosilganda darhol `+1`.
- Tortiladigan tovar (`KG`, `LITER`, `METER`) bosilganda `Modal` ochiladi va `Input` fokusda bo'ladi:
  - Vergul ham, nuqta ham qabul qilinadi (`1,250` = `1.25`).
  - Qoldiqdan oshsa — `Alert type="warning"` (`Qoldiq faqat ...`).
  - `0` yoki manfiy — `Alert type="error"`, OK tugmasi bloklangan.
  - `Enter` — savatchaga qo'shadi.

---

## 3. To'lov oynasi (`PaymentModal`, `F8`)

```text
+------------------------------------------+
| To'lov                               [x] |
|           To'lanishi kerak               |
|             73 500 so'm                  |  <- 28px strong, tabular-nums
|                                          |
| [Naqd]  [Karta]  [O'tkazma]  [Qarzga*]   |  <- *mijozsiz disabled ("Mijoz tanlang")
| Naqd      [ 50 000 so'm ]                |
| Karta     [ 23 500 so'm ]                |
| O'tkazma  [      0 so'm ]                |
| Qarzga    [      0 so'm ]                |
|------------------------------------------|
| Berilgan naqd [ 100 000 so'm ]           |
| (Aniq) (75 000) (80 000) (100 000)       |
| QAYTIM                    50 000 so'm    |  <- 22px strong
|------------------------------------------|
| [!] Qolgan summa: 0 so'm (bo'lsa Alert)  |
| [Bekor qilish]    [Tasdiqlash (Enter)]   |  <- qolgan != 0 bo'lsa disabled
+------------------------------------------+
```

**Qoidalar:**
- Usul tugmasi bosilganda — butun summa o'sha usulga tushadi.
- **Qarzga** — mijoz tanlanmagan bo'lsa bloklangan, placeholder: `"Mijoz tanlang"`. Onlayn buyurtmani topshirishda (`T-64`) — butunlay yashirin/bloklangan (`allowDebt={false}`).
- **Idempotentlik:** oyna ochilganda bitta `Idempotency-Key` (UUID) yaratiladi; tarmoq xatosida **"Qayta urinish"** o'sha kalitni yuboradi.
- **AntD komponentlar:** `Modal`, `Button`, `MoneyInput`, `MoneyText`, `Divider`, `Alert`, `Typography`.

---

## 4. Holatlar (ekran va xabarlar)

| Holat | Ko'rinish (AntD) | Foydalanuvchi ko'radigan matn |
| --- | --- | --- |
| **Smena yopiq** | `/pos/shift` ga yo'naltirish (`Card` + `MoneyInput`) | *"Hozir sizda ochiq smena yo'q. Ishni boshlashdan oldin kassadagi boshlang'ich naqd pulni kiriting."* |
| **Tovar topilmadi** | `EmptyState` + noma'lum skan uchun `playScanErrorBeep()` | *"Tovar topilmadi: 4780..."* |
| **Qoldiq yetmaydi** | `Alert type="error"` + savatcha qatori `colorErrorText` | *"Qoldiq yetarli emas: Coca-Cola 1,5 l (bor: 2, so'ralgan: 5)"* |
| **Internet yo'q** | `PaymentModal` ichida `Alert type="error"`, savatcha saqlanadi | *"Internet yo'q. Qayta urinish"* |
| **Sotuv muvaffaqiyatli** | `message.success` + chek chop etish (sozlama yoqiq bo'lsa) + qidiruvga fokus | *"Sotuv № 128 qabul qilindi"* |
| **Qarz limiti oshdi** | `Alert type="error"` to'lov oynasida | *"Mijozning qarz limiti oshib ketdi."* |
| **Chegirma ruxsati** | `Alert type="error"` / oldindan chegara eslatmasi | *"≤ 5% = 4 999 so'm"* / *"Chegirma chegarasi oshdi yoki sabab kiritilmagan."* |
| **Qaytarish ruxsati yo'q** | `Alert type="error"` `ReturnModal` da | *"Kassir faqat joriy smenadagi sotuvni qaytara oladi. Menejerni chaqiring."* |
| **Yuklanmoqda** | `Skeleton` | — |

---

## 5. Smena ekranlari (`/pos/shift`)

### 5.1 Smenani ochish
- `Card` (`maxWidth: 640`), `PageHeader`, `MoneyInput` (`Boshlang'ich naqd`), katta `Button type="primary" size="large"` (**"Smenani ochish"**).
- Oxirgi yopilgan smena bo'lsa — tepada natija `Alert` (kamomad — `error`, ortiqcha — `warning`, mos — `success`).

### 5.2 Smenani yopish (`CloseShiftModal`)
- `MoneyInput` (`Kassada sanalgan naqd`).
- Yig'ma `Collapse`: **"Kupyuralar bo'yicha hisoblash (ixtiyoriy)"** — `200 000`, `100 000`, `50 000`, `20 000`, `10 000`, `5 000`, `2 000`, `1 000` so'm × `InputNumber` → jami avtomatik to'ldiriladi.
- Ixtiyoriy izoh (`Input.TextArea`).
- Tasdiqlangandan keyin `Descriptions` natijasi: **Kutilgan naqd**, **Sanalgan naqd**, **Farq** (`Tag`: `Kamomad` — qizil / `Ortiqcha` — sariq / `Mos` — yashil).

---

## 6. Chek dizayni (80 mm va 58 mm) va X-hisobot

**Umumiy qoidalar:**
- Monospace shrift (`font-family: monospace`), qora-oq (`color: black; background: white`), ajratuvchi — `1px dashed black`.
- `@page { size: 80mm auto; margin: 0; }` (kontent kengligi **72 mm**); 58 mm uchun `@page { size: 58mm auto; margin: 0; }` (kontent kengligi **48 mm**).
- Shrift o'lchamlari: asosiy — **11 px**, do'kon nomi — **14 px** bold, `JAMI` / `KUTILGAN NAQD` — **13 px** bold.
- Chop etish: yashirin `iframe` + `srcdoc` + `escapeHtml` (`dangerouslySetInnerHTML` yo'q).

### 6.1 Sotuv cheki (80 mm)

```text
         Baraka Market
         Asosiy filial
       Chilonzor, 5-mavze
       Tel: +998901234567
--------------------------------
Chek:                  № 000128
Sana:          24.12.2026 15:30
Kassir:               Niginaxon
Mijoz:            Karimov Aziz
--------------------------------
Coca-Cola 1,5 l
2 dona × 16 000 so'm 32 000 so'm
Olma Gold
1.5 kg × 12 000 so'm 18 000 so'm
--------------------------------
Tovar summasi        50 000 so'm
Chegirma             -2 000 so'm
JAMI                 48 000 so'm
--------------------------------
Naqd                 30 000 so'm
Qarzga               18 000 so'm
Berilgan naqd        50 000 so'm
Qaytim               20 000 so'm
Jami qarzi           68 000 so'm
--------------------------------
    Xaridingiz uchun rahmat!
```

### 6.2 58 mm moslashuvi

```text
     Baraka Market
     Asosiy filial
------------------------
Chek:          № 000128
Sana:  24.12.2026 15:30
Kassir:       Niginaxon
------------------------
Coca-Cola 1,5 l
2×16 000     32 000 so'm
------------------------
JAMI         48 000 so'm
Naqd         48 000 so'm
------------------------
 Xaridingiz u/n rahmat!
```

### 6.3 Smena hisoboti (X-hisobot)

```text
   SMENA HISOBOTI (X)
     Asosiy filial
--------------------------------
Smena:                       #7
Kassir:               Niginaxon
Ochilgan:      24.12.2026 09:00
Boshlang'ich naqd   100 000 so'm
--------------------------------
Sotuv (5 ta)        400 000 so'm
Naqd                250 000 so'm
Karta               100 000 so'm
O'tkazma             20 000 so'm
Qarzga               30 000 so'm
Chegirmalar           5 000 so'm
--------------------------------
Qaytarish (1 ta)     20 000 so'm
Naqd qaytgan         20 000 so'm
Qarz to'lovi (naqd)  50 000 so'm
Naqd xarajat         30 000 so'm
Yetkazib beruv.      40 000 so'm
--------------------------------
KUTILGAN NAQD       310 000 so'm
```

---

## 7. Klaviatura tugmalari jadvali

| Tugma | Amal | Qachon ishlaydi |
| --- | --- | --- |
| `F2` | Qidiruv maydoniga fokus | Oyna yopiq bo'lsa |
| `F4` | Mijoz tanlash oynasi | Oyna yopiq bo'lsa |
| `F8` | To'lov oynasi | Savatchada kamida 1 tovar bo'lsa |
| `↑` / `↓` | Savatchadagi qatorlar bo'ylab yurish | Matn maydonidan tashqarida |
| `+` / `−` | Tanlangan qator miqdorini oshirish/kamaytirish (`1` dona yoki `0,5` kg) | Matn maydonidan tashqarida |
| `Delete` | Tanlangan qatorni o'chirish | Matn maydonidan tashqarida |
| `Enter` | Qidiruvda 1-tovarni qo'shish; to'lov oynasida — tasdiqlash | Mos oyna faol bo'lganda |
| `Esc` | Ochiq oynani / mobil `Drawer` ni yopish; bo'lmasa — savatchani tozalash (tasdiq bilan) | Doim |

---

## 8. Rasmiy UI matnlar (o'zbek, lotin)

- Tugmalar: `To'lov (F8)`, `Tasdiqlash (Enter)`, `Qayta urinish`, `Bekor qilish`, `Smenani ochish`, `Smenani yopish`, `Smena hisoboti`, `Chop etish (X-hisobot)`, `Chekni qayta chop etish`, `Hammasini`, `Chiqish`, `Savatcha`.
- Bo'lim sarlavhalari: `Savatcha`, `To'lov`, `Kassa smenasi`, `Sotuvlar tarixi`, `Qaytarish`, `Buyurtma № ...`, `Kutilgan naqd`, `Qaytim`.
- Holat yorliqlari: `Ochiq`, `Kamomad`, `Ortiqcha`, `Mos`, `Olib ketish`, `Yetkazib berish`, `Qoldiq yo'q`.
- **Kirill harflari ishlatilmaydi.**

---

## 9. Qabul mezonlari nazorati

- [x] Kassa (`1366×768` va `1920×1080`), mobil (`375 px`), to'lov oynasi va barcha holatlar sxemasi yozilgan.
- [x] Smena ochish va yopish (kupyura yordamchisi bilan) tasvirlangan.
- [x] Chek 80 mm, 58 mm va X-hisobot variantlari keltirilgan.
- [x] AntD komponent nomlari, tema tokenlari (`#...` yo'q), klaviatura va o'zbekcha matnlar jadvali kiritilgan.
- [ ] `T-21` prototipi `router.tsx` orqali `PosLayout` ga ulangach jonli skrinshotlar shu hujjatga qo'shiladi.
