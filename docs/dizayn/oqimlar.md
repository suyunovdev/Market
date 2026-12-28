# Asosiy oqimlar (T-08)

Bu faylda platformaning 5 ta asosiy ish oqimi mermaid diagramma bilan berilgan.
GitHub'da faylni ochsangiz, diagrammalar avtomatik chiziladi.

- Wireframe'lar: [`wireframe/`](wireframe/README.md)
- Qoidalar: [`../arxitektura.md`](../arxitektura.md) 7 va 8-bo'limlar
- Xato kodlari: [`../api.md`](../api.md) 2-bo'lim

Har oqimda qadamlar yonida `→ [ekran]` belgisi bor — shu qadam qaysi wireframe'ga mos keladi.

## 1. Do'kon ochish → birinchi tovar → kirim → birinchi sotuv (egasi)

Maqsad: yangi foydalanuvchi ro'yxatdan o'tib, 10 daqiqada birinchi chekni chiqaradi.

```mermaid
flowchart TD
    A["Landing: Do'kon ochish"] --> B["Ro'yxatdan o'tish<br/>do'kon nomi, slug, egasi ismi, telefon, parol"]
    B -->|telefon band| B1["Xato: Bu telefon allaqachon ro'yxatda"]
    B -->|parol qisqa| B2["Xato: Parol kamida 8 belgi"]
    B -->|parol zaif / 4-urinish| B3["Xato: 15 daqiqaga bloklandi"]
    B -->|ok| C["Kirish: egasi sifatida /dashboard"]
    C --> D["Bo'sh dashboard:<br/>Birinchi tovarni qo'shing"]
    D --> E["Tovarlar /products → Tovar qo'shish drawer<br/>nom, toifa, birlik, sotuv narxi, shtrix-kod, rasm"]
    E -->|shtrix-kod band| E1["Xato: Bu shtrix-kod boshqa tovarda bor"]
    E -->|saqlandi| F["Tovar ro'yxatda, qoldiq 0"]
    F --> G["Kirim /receipts → Yangi kirim<br/>yetkazib beruvchi, qatorlar: tovar, miqdor, kirim narxi"]
    G --> H["Saqlash (qoralama DRAFT) → O'tkazish (POSTED)"]
    H -->|o'tkazilganni tahrirlash| H1["Xato: O'tkazilgan kirim o'zgarmaydi"]
    H -->|ok| I["Qoldiq /stock: miqdor paydo bo'ldi, tannarx hisoblandi"]
    I --> J["Kassa /pos → Smena ochish<br/>boshlang'ich naqd"]
    J --> K["Tovar qidiruv / skaner → savatcha → To'lov"]
    K --> L["To'lov oynasi: naqd yoki karta → Tasdiqlash"]
    L --> M["Chek chiqadi; qoldiq kamaydi; dashboard raqamlari yangilandi"]
    M --> N["Birinchi sotuv /sales ro'yxatida"]
```

## 2. Kassada sotuv (skaner, aralash to'lov, qarzga) (kassir)

```mermaid
flowchart TD
    A["Kassa /pos"] --> B{Smena ochiqmi?}
    B -->|yo'q| B1["Ogohlantirish: Smena ochilmagan → Smena ochish"]
    B1 --> A
    B -->|ha| C["Tovar ustuni: skaner yoki nom / shtrix-kod qidiruv"]
    C -->|topilmadi| C1["Xato: Bunday tovar topilmadi"]
    C -->|topildi| D["Savatcha: miqdor, narx, summa"]
    D -->|qoldiq yetmasa| D1["Xato: Qoldiq yetarli emas (2 dona bor)"]
    D -->|kg tovar 1,255 kg kiritish| D2["Miqdor 3 xonagacha kasr"]
    D --> E["To'lov tugmasi → to'lov oynasi"]
    E --> F{To'lov turi}
    F -->|Aralash: naqd + karta| F1["Summalar yig'indisi = jami bo'lishi shart"]
    F1 -->|yig'indi mos emas| F2["Xato: To'lov summasi jamiga teng emas"]
    F --> G["Naqd qabul qilindi → qaytim = qabul qilingan - naqd qismi"]
    F --> H{Chegirma bor}
    H -->|kassir 5% dan oshdi| H1["Xato: Chegirma 5% dan oshdi; sabab va menejer kerak"]
    H -->|ok, sabab yozilgan| I
    F --> Q{Qarzga sotish}
    Q -->|mijoz tanlanmagan| Q1["Xato: Qarzga sotish uchun mijozni tanlang"]
    Q -->|limitdan oshdi| Q2["Xato: Mijoz qarzi limiti oshib ketdi"]
    Q -->|ok| I["Tasdiqlash"]
    G --> I
    F -->|karta / o'tkazma| I
    I -->|internet uzildi, qayta bosildi| I1["Bitta chek: dublikat yaratilmaydi"]
    I -->|ok| J["Chek (80 mm PDF), savatcha tozalanadi, qoldiq kamayadi"]
    J --> K["Smena kassasi va sotuvlar ro'yxati yangilanadi"]
```

## 3. Qaytarish (kassir — o'z smenasi; menejer/ega — 30 kun)

```mermaid
flowchart TD
    A["Sotuvlar /sales"] --> B["Chekni topish: sana, chek raqami yoki mijoz"]
    B --> C["Chek sahifasi /sales/:id"]
    C --> D["Qaytarish tugmasi"]
    D --> E{Kim qaytaryapti?}
    E -->|kassir: joriy ochiq smenadagi sotuv| G
    E -->|kassir: eski smena sotuvi| E1["Tugma yo'q: menejerga ayting"]
    E -->|menejer / ega| F{30 kun ichidami?}
    F -->|yo'q| F1["Xato: Qaytarish muddati o'tgan"]
    F -->|ha| G["Qaytarish oynasi: qaytgan miqdor, sabab"]
    G -->|miqdor sotilgan - avval qaytarilgandan ko'p| G1["Xato: Qaytarilgan miqdor sotilgandan ko'p"]
    G --> H{Pulni qaytarish usuli}
    H -->|naqd| I{Smena ochiqmi?}
    I -->|yo'q| I1["Xato: Smena ochilmagan"]
    I -->|ha| K["Tasdiqlash"]
    H -->|karta / o'tkazma| K
    H -->|qarzdan ayirish| J["Mijozning hozirgi qarzi >= summa bo'lishi kerak"]
    J -->|qarz kam| J1["Xato: Mijoz qarzida bu summa yo'q"]
    J -->|ok| K
    K --> L["Qaytarish yozildi: qoldiq qaytdi, summa chegirma ulushi bilan hisoblandi"]
    L --> M["Chek sahifasida Qaytarilgan belgisi; smena kassasi kamaydi (naqd bo'lsa)"]
```

## 4. Onlayn buyurtma: vitrina → xodim → kassa (xaridor, kassir)

```mermaid
sequenceDiagram
    actor X as Xaridor
    participant V as Vitrina (mobil)
    participant B as Backend
    participant T as Telegram (xodim)
    actor K as Kassir

    X->>V: Tovarni savatchaga qo'shadi (qoldiq soni emas, faqat "bor")
    X->>V: Buyurtma: ism, telefon, olib ketish / yetkazish, manzil
    V->>B: POST /api/public/orders
    alt Do'kon vitrinasi buyurtma qabul qilmaydi
        B-->>V: 422 ORDERS_DISABLED
        V-->>X: "Bu do'kon hozir buyurtma qabul qilmaydi"
    else Tovar tugagan yoki yetarli emas
        B-->>V: 422 INSUFFICIENT_STOCK
        V-->>X: "Tovar tugagan, savatchani o'zgartiring"
    else Summa eng kam summadan kam
        B-->>V: 422 MIN_ORDER_AMOUNT
        V-->>X: "Eng kam buyurtma summasi: X so'm"
    else ok
        B-->>V: 201, publicToken
        B->>T: Yangi buyurtma xabari
        V-->>X: "Buyurtmangiz qabul qilindi"
    end
    K->>T: Buyurtmalar /orders → Tasdiqlash (CONFIRMED)
    T->>B: Qoldiq band qilinadi (reserve)
    Note over K: Band tovar kassada sotilmaydi
    K->>T: Tayyor (READY)
    Note over X: Xaridorga holat xabari
    X->>K: Buyurtmani oladi va to'laydi
    K->>T: Topshirish (complete), ochiq smena kerak
    T->>B: Bandlik bo'shaydi + sotuv yaratiladi (source = ONLINE)
    K-->>X: Chek; buyurtma COMPLETED
    K->>T: Bekor qilish (sabab bilan) → bandlik bo'shaydi (CANCELLED)
```

## 5. Inventarizatsiya (omborchi sanaydi, ega/menejer yakunlaydi)

```mermaid
flowchart TD
    A["Inventarizatsiya /inventories"] --> B["Yangi inventarizatsiya: filial, toifa (ixtiyoriy)"]
    B --> C["Qoralama (DRAFT): barcha faol tovarlar qatori qo'shiladi<br/>kutilgan = hozirgi qoldiq"]
    C --> D["Sanash ekrani: har qatorga sanalgan miqdor"]
    D -->|qisman saqlash ham mumkin| E["Farq = sanalgan - kutilgan<br/>0 — yashil, + ortiqcha, - kam (qizil)"]
    E --> F["Yakunlash (OWNER / MANAGER)"]
    F -->|sanalmagan qator bor| F1["Xato: Barcha qatorlar sanalmagan"]
    F -->|ok| G["Kutilgan = yakunlash paytidagi qoldiq<br/>har farq uchun ADJUSTMENT harakati"]
    G --> H["Qoldiq sanalgan miqdorga tenglashdi;<br/>harakatlar tarixida ko'rinadi"]
```

## Oqim → ekran xaritasi

| Oqim | Ekranlar (wireframe) |
| --- | --- |
| 1. Do'kon ochish | [02 ro'yxatdan o'tish](wireframe/02-royxatdan-otish.md), [03 dashboard](wireframe/03-dashboard.md), [07 tovarlar](wireframe/07-tovarlar-drawer.md), [08 kirim](wireframe/08-kirim.md), [09 qoldiq](wireframe/09-qoldiq.md), [01 kirish](wireframe/01-kirish.md), [04 kassa](wireframe/04-kassa.md), [05 to'lov](wireframe/05-tolov-oynasi.md) |
| 2. Kassada sotuv | [04 kassa](wireframe/04-kassa.md), [05 to'lov oynasi](wireframe/05-tolov-oynasi.md), [06 smena yopish](wireframe/06-smena-yopish.md) |
| 3. Qaytarish | [15 sotuvlar va qaytarish](wireframe/15-sotuvlar-qaytarish.md) |
| 4. Onlayn buyurtma | [14 vitrina (mobil)](wireframe/14-vitrina-mobil.md), [13 buyurtmalar](wireframe/13-buyurtmalar.md), [04 kassa](wireframe/04-kassa.md) |
| 5. Inventarizatsiya | [10 inventarizatsiya](wireframe/10-inventarizatsiya.md), [09 qoldiq](wireframe/09-qoldiq.md) |
| Mijoz va qarz | [11 mijoz kartasi](wireframe/11-mijoz-kartasi.md), [12 hisobotlar](wireframe/12-hisobotlar.md) |
