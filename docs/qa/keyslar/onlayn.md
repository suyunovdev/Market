# Test keyslari — vitrina, onlayn buyurtma va Telegram (T-69)

Asos: `docs/api.md` 4.12–4.13, `docs/arxitektura.md` 7.11, 7.12
Muhit: staging (`market.84-46-252-77.sslip.io`) · Sana: 26.01.2027 (Demo №3 dan bir kun oldin)
Qurilmalar: **iPhone** (Safari + Telegram Mini App) va **Android** (Chrome + Telegram Mini App), 375 px
Ma'lumot: faqat test do'koni, soxta ism/telefon/narx. Haqiqiy mijoz ma'lumoti yo'q.
Ustuvorlik: **P0 — kritik** (buyurtma yo'qoladi, qoldiq/band noto'g'ri, pul noto'g'ri), **P1 — yuqori** (asosiy oqim buziladi), **P2 — o'rta**, **P3 — past**.
Har keys: oldingi holat → qadamlar → kutilgan natija → havola.

**Tayyorgarlik (bir marta):**
- Do'kon: `Baraka Test` (`slug = baraka-test`), tarif `STANDARD`, `status = ACTIVE`.
  Sozlamalar: `onlineOrdersEnabled = true`, `onlineBranchId = A`, `deliveryEnabled = true`, `deliveryFee = 10 000`, `minOrderAmount = 30 000`.
- Do'kon: `Kichik Test` (`slug = kichik-test`), tarif `FREE`, `onlineOrdersEnabled = true` (tarif sinovi uchun).
- Do'kon: `Blok Test` (`slug = blok-test`), `status = BLOCKED` (super-admin bloklagan).
- Filial A (Asosiy). Xodimlar: OWNER (`Aziz`, Telegram ulangan), MANAGER (`Dilnoza`, Telegram ulangan), CASHIER (`Sardor`, smenasi ochiq, boshlang'ich naqd 100 000).
- Tovarlar (A filial):

| Tovar | Birlik | Narx | `showOnline` | Qoldiq |
| --- | --- | --- | --- | --- |
| Olma | PIECE | 5 000 | ha | 25 |
| Shakar | KG | 12 990 | ha | 10 |
| Tuz | PIECE | 3 000 | ha | 2 |
| Non | PIECE | 4 000 | ha | 0 |
| Sut | PIECE | 8 000 | **yo'q** | 5 |

- `Kichik Test` tovari: `Nova` (PIECE, 20 000, `showOnline` ha, qoldiq 10).
- Brauzer: telefon (375 px), Telegram staging boti — `t.me/<staging_bot>?start=s_baraka-test`.
- Tekshirishdan oldin `GET /api/public/stores/baraka-test` javobini yozib qo'yish.

## 1. Vitrina (ochiq, tokensiz)

### ONL-101 — Vitrina tokensiz ochiladi (iPhone + Android) · P0
- **Oldin:** `Baraka Test` ACTIVE, STANDARD.
- **Qadam:** Chiqish (logout) qilib, brauzerda `/s/baraka-test` ni ochish — iPhone Safari va Android Chrome'da; keyin Telegram Mini App ichida.
- **Kutilgan:** Do'kon nomi, telefoni (qo'ng'iroq tugmasi), manzili ko'rinadi; `GET /api/public/stores/baraka-test` → `200 PublicStore`, `acceptsOrders = true`; 375 px'da gorizontal siljish yo'q, konsolda xato yo'q.

### ONL-102 — Katalogda faqat onlayn tovarlar · P0
- **Qadam:** Vitrinada katalogni varaqlash; `GET /api/public/stores/baraka-test/products`.
- **Kutilgan:** `Olma`, `Shakar`, `Tuz`, `Non` ko'rinadi; `Sut` (`showOnline = false`) va o'chirilgan tovar **yo'q**; javobda `costPrice` (tannarx) maydoni umuman yo'q.

### ONL-103 — Tugagan tovar savatchaga tushmaydi · P1
- **Oldin:** `Non` qoldig'i 0, `showOnline = true`.
- **Qadam:** `Non` kartochkasidagi `+` ni bosish; so'ng `POST .../orders` ga `Non` bilan so'rov yuborish.
- **Kutilgan:** `Non` kulrang "Tugagan", `+` ishlamaydi, savatchaga qo'shilmaydi; API'da `inStock = false`, javobda **miqdor raqami yo'q**; so'rov → `422 INSUFFICIENT_STOCK`.

### ONL-104 — Qidiruv, toifalar va cheksiz scroll · P2
- **Qadam:** Qidiruvga `ol` yozish; toifa chip'ini tanlash; katalog oxirigacha scroll qilish (`pageSize = 20`).
- **Kutilgan:** `ol` → `Olma`; toifalar gorizontal chip'da; keyingi sahifa scroll'da yuklanadi, tovar ikki marta takrorlanmaydi, pastga yetganda indikator yo'qoladi.

### ONL-105 — KG tovarda 0,5 qadam · P1
- **Qadam:** `Shakar`ni savatchaga qo'shish, `+` bosib 0,5 → 1 kg qilish; `Olma`ni 1,5 dona qilishga urinish.
- **Kutilgan:** `Shakar` 0,5 qadam bilan oshadi (`amount = 12 990 × 0,5 = 6 495`); `Olma` (dona) faqat butun; 0 ga tushirilsa qator savatchadan chiqadi; 1,5 dona API'da `422 INVALID_QUANTITY`.

### ONL-106 — Savatcha sahifa yangilangach saqlanadi · P2
- **Qadam:** Savatchaga 2 xil tovar qo'shib, sahifani yangilash (F5 / pastdan tortib yangilash); brauzerni butunlay yopib qayta ochish.
- **Kutilgan:** Savatcha `localStorage`dan tiklanadi, miqdor va jami bir xil; `localStorage` bloklangan (maxfiy oyna) bo'lsa ham sahifa yiqilmaydi, savatcha bo'sh boshlanadi.

### ONL-107 — Noto'g'ri yoki bloklangan slug · P2
- **Qadam:** `/s/mavjud-emas` va `/s/blok-test` ni ochish; `GET /api/public/stores/blok-test` yuborish.
- **Kutilgan:** Ikkalasi `404`, sahifada tushunarli "Do'kon topilmadi" (oq ekran emas, konsolda yiqilish yo'q); bloklangan do'kon tovarlari va narxlari ko'rinmaydi.

## 2. Savatcha, buyurtma formasi va qoidalar

### ONL-108 — Eng kam summa · P1
- **Oldin:** `minOrderAmount = 30 000`.
- **Qadam:** Savatchaga 5 dona `Olma` (25 000) qo'shish; so'ng 6 dona qilish (30 000); so'ng 5 donaga `POST .../orders` yuborish.
- **Kutilgan:** 25 000 da tugma bloklangan va "Eng kam buyurtma 30 000 so'm" sababi yozilgan; 30 000 da tugma ochiladi; 25 000 ga so'rov → `422 MIN_ORDER_AMOUNT`, buyurtma yaratilmaydi.

### ONL-109 — Yetkazib berish: manzil va narx · P1
- **Oldin:** `deliveryEnabled = true`, `deliveryFee = 10 000`.
- **Qadam:** 3 dona `Olma` + 2 kg `Shakar` (jami 40 980) savatchada `DELIVERY` ni tanlash; avval manzilsiz, keyin manzil bilan yuborish.
- **Kutilgan:** `DELIVERY` tanlanganda manzil maydoni chiqadi va jami `50 980` (40 980 + 10 000) ko'rinadi; manzilsiz yuborilsa `400 VALIDATION_ERROR`; manzil bilan `201`, `total = 50 980`.

### ONL-110 — Olib ketish (PICKUP) · P1
- **Qadam:** O'sha savatcha bilan `PICKUP` tanlab yuborish.
- **Kutilgan:** Manzil so'ralmaydi, yetkazish narxi qo'shilmaydi: `total = 40 980`; javob `201 { number, publicToken, status: "NEW", total }`; `number` takrorlanmaydi.

### ONL-111 — Muvaffaqiyatli buyurtma va holat sahifasi · P0
- **Oldin:** Savatcha: 3 dona `Olma` + 2 kg `Shakar`.
- **Qadam:** Ism `Test Xaridor`, telefon `+998 90 123 45 67`, izoh `Eshik oldiga qo'ying`, `PICKUP` → yuborish; keyin `/s/baraka-test/orders/<token>` sahifasini ochish.
- **Kutilgan:** `201`; holat sahifasida `Qabul qilindi` yashil, keyingi qadamlar kulrang, buyurtma raqami va jami 40 980; sahifa 30 soniyada o'zi yangilanadi; `GET /api/public/orders/:token` faqat `PublicOrder` maydonlarini beradi; paneldagi buyurtmada `source = "WEB"`.

### ONL-112 — Qoldiq yetmasa buyurtma yaratilmaydi · P1
- **Oldin:** `Tuz` qoldig'i 2.
- **Qadam:** Savatchaga 3 dona `Tuz` qo'shib yuborish (yoki `POST .../orders` ni to'g'ridan-to'g'ri).
- **Kutilgan:** `422 INSUFFICIENT_STOCK`, `details.items` da `Tuz`; savatchada shu tovar belgilanadi; bazada yangi buyurtma yo'q.

### ONL-113 — Bitta IP'dan 10 daqiqada 5 buyurtma · P2
- **Qadam:** Bir IP'dan ketma-ket 5 ta to'g'ri buyurtma, keyin 6-chisini yuborish.
- **Kutilgan:** 1–5 → `201`; 6-chi → `429 TOO_MANY_REQUESTS`; vitrinada tushunarli matn ("Biroz kuting..."), 6-chi buyurtma bazada yaratilmaydi; 10 daqiqadan keyin yana mumkin.

### ONL-114 — `onlineOrdersEnabled = false` · P1
- **Oldin:** `Baraka Test` sozlamasida `onlineOrdersEnabled = false` (OWNER qiladi).
- **Qadam:** Vitrinani ochish; savatchaga tovar qo'shib yuborishga urinish; `POST .../orders` ni to'g'ridan-to'g'ri.
- **Kutilgan:** `PublicStore.acceptsOrders = false`; sahifada "Do'kon hozir onlayn buyurtma qabul qilmaydi", tugma bloklangan, katalog ko'rinadi; so'rov → `422 ORDERS_DISABLED`. Sozlama qaytarilgach buyurtma yana ishlaydi.

### ONL-115 — Xaridor telefoni bo'yicha topiladi yoki yaratiladi · P2
- **Oldin:** Mijoz `Ali` telefoni `+998 90 111 22 33` bilan mavjud.
- **Qadam:** `Ali` telefoni bilan buyurtma; keyin yangi telefon `+998 90 999 88 77` bilan buyurtma; `GET /api/customers?search=90`.
- **Kutilgan:** `Ali` ikkinchi marta yaratilmaydi (bitta mijoz), buyurtma unga bog'lanadi; yangi telefon uchun bitta yangi mijoz; mijozlar qarzi o'zgarmaydi (qarzga buyurtma yo'q).

## 3. Panel: buyurtma holatlari (OWNER / MANAGER / CASHIER)

### ONL-116 — Panelda yangi buyurtma ko'rinadi · P0
- **Oldin:** ONL-111 buyurtmasi yaratilgan.
- **Qadam:** OWNER bilan panelga kirib `Buyurtmalar` bo'limini ochish; `GET /api/orders?status=NEW`; CASHIER (`Sardor`) bilan ham ochish.
- **Kutilgan:** Buyurtma ro'yxatda birinchi (eng yangi tepada), raqami, xaridor ismi, jami 40 980, `NEW` nishoni, `source = "WEB"`; OWNER va CASHIER ikkalasi ko'radi; `GET /api/orders/pending-count` → `{ new: 1, confirmed: 0, ready: 0 }`.

### ONL-117 — Tasdiqlash qoldiqni band qiladi · P0
- **Oldin:** `Olma` qoldig'i 25 (band 0), buyurtmada 3 dona.
- **Qadam:** Buyurtmani `CONFIRMED` qilish (`POST /api/orders/:id/status { status: "CONFIRMED" }`); `GET /api/products` va kassada `Olma`ni sotishga urinish.
- **Kutilgan:** `confirmedAt` to'ladi; `Olma`: `quantity = 25`, `reserved = 3`, `available = 22`; kassada 23 dona sotish → `422 INSUFFICIENT_STOCK`; 22 dona sotish mumkin.

### ONL-118 — Tasdiqlashda qoldiq yetmasa · P1
- **Oldin:** `Tuz` qoldig'i 2, yangi buyurtmada 2 dona `Tuz` (tasdiqlanmagan).
- **Qadam:** Kassada 2 dona `Tuz`ni sotib qo'yish; keyin buyurtmani tasdiqlash.
- **Kutilgan:** `422 INSUFFICIENT_STOCK`, `details.items` da `Tuz`; buyurtma `NEW` bo'lib qoladi, `reserved` o'zgarmaydi, sotuvga ta'sir yo'q; xabarda tovar nomi ko'rinadi.

### ONL-119 — CONFIRMED → READY · P1
- **Qadam:** Tasdiqlangan buyurtmani `READY` qilish; xaridor holat sahifasini yangilash.
- **Kutilgan:** `readyAt` to'ladi; xaridor sahifasida `Tayyor` bosqichi belgilangan; band (`reserved`) saqlanib qoladi; `GET /api/public/orders/:token` da `status = "READY"`.

### ONL-120 — Noto'g'ri holat o'tishi · P1
- **Qadam:** Yangi buyurtmani tasdiqlamasdan `READY` qilishga urinish; `NEW` → `COMPLETED`; `COMPLETED` buyurtmani `CANCELLED` qilish.
- **Kutilgan:** Har biri `422 INVALID_STATUS_TRANSITION`; buyurtma holati va `reserved` o'zgarmaydi; tugmalar interfeysda ham yashirilgan/Bloklangan.

### ONL-121 — Bekor qilish sabab bilan, band bo'shaydi · P0
- **Oldin:** `CONFIRMED` buyurtma, `Olma reserved = 3`, `available = 22`.
- **Qadam:** Avval sababsiz bekor qilish; keyin sabab `Tovar yo'q` bilan bekor qilish (`status: "CANCELLED"`).
- **Kutilgan:** Sababsiz → `400 VALIDATION_ERROR`; sabab bilan → `cancelledAt` va `cancelReason = "Tovar yo'q"`; `Olma`: `reserved = 0`, `available = 25`; xaridor sahifasida "Bekor qilindi — Tovar yo'q".

### ONL-122 — Bekor qilingan buyurtma qayta tiklanmaydi · P2
- **Qadam:** `CANCELLED` buyurtmani `CONFIRMED` qilishga urinish.
- **Kutilgan:** `422 INVALID_STATUS_TRANSITION`; `reserved` yana band bo'lmaydi.

### ONL-123 — Har bir o'tish tarixda qoladi · P2
- **Qadam:** Bir necha o'tishdan keyin `AuditLog` ni (yoki buyurtma tarixini) tekshirish; `Order.handledBy`.
- **Kutilgan:** Har bir o'zgarish alohida yozuv: kim, qachon, eski holat → yangi holat, `orderId`; `handledBy` oxirgi ish qilgan xodim.

## 4. Kassada topshirish (`complete`)

### ONL-124 — Tayyor buyurtmani topshirish · P0
- **Oldin:** `Sardor` smenasi ochiq; `Olma` `quantity = 25, reserved = 3, available = 22`, `Shakar` `reserved = 2`; buyurtma `READY`, jami 40 980.
- **Qadam:** `POST /api/orders/:id/complete` `Idempotency-Key` bilan: `{ payments: { cash: 40 980, card: 0, transfer: 0 }, cashReceived: 50 000 }`; kassada sotuvlar ro'yxatini va smena hisobotini ochish.
- **Kutilgan:** `201 { order: COMPLETED, saleId }`; `Order.saleId` to'ladi; sotuv `40 980`, `source = ONLINE` (yoki ekvivalent belgi), qaytim 9 020; `Olma`: `quantity = 22, reserved = 0, available = 22`; `Shakar`: `reserved = 0`; smena hisobotidagi naqd sotuvlarga qo'shiladi; xaridor sahifasi "Topshirildi".

### ONL-125 — Qoldiq ikki marta kamaymaydi · P0
- **Oldin:** ONL-124 bilan bir xil.
- **Qadam:** Topshirishdan oldin va keyin `GET /api/products` dagi `Olma` qatorini solishtirish.
- **Kutilgan:** Faqat 3 dona kamayadi (25 → 22), ya'ni 22 → 19 emas; `reserved` 0; `available = quantity`; boshqa tovarlar qoldig'i o'zgarmaydi.

### ONL-126 — Smena yopiq bo'lsa topshirib bo'lmaydi · P1
- **Oldin:** `Sardor` smenasini yopgan.
- **Qadam:** `READY` buyurtmani `complete` qilish.
- **Kutilgan:** `422 SHIFT_REQUIRED`; buyurtma `READY` qoladi, `saleId` bo'sh, `reserved` saqlanadi; smena ochilgach topshirish mumkin.

### ONL-127 — Idempotentlik: ikki marta yuborilsa ham bitta sotuv · P1
- **Oldin:** `READY` buyurtma, smena ochiq.
- **Qadam:** Bir xil `Idempotency-Key` bilan `complete` ni ikki marta (ketma-ket va deyarli bir vaqtda) yuborish.
- **Kutilgan:** Bitta sotuv va bitta `Sale`, bitta `saleId`; ikkinchi javob avvalgi natijani qaytaradi (yoki `409`, lekin yangi sotuv **yaratilmaydi**); qoldiq bir marta kamayadi.

### ONL-128 — To'lovlar yig'indisi buyurtma summasiga teng · P1
- **Oldin:** `READY` buyurtma 40 980.
- **Qadam:** `complete` da `payments: { cash: 30 000 }` yuborish.
- **Kutilgan:** `422 PAYMENT_MISMATCH`; sotuv yaratilmaydi, buyurtma `READY` qoladi; qarz (`DEBT`) to'lov turi qabul qilinmaydi.

### ONL-129 — Yetkazib berishli buyurtma sotuvi · P1
- **Oldin:** `DELIVERY` buyurtma: savatcha 40 980, `deliveryFee` 10 000, `total` 50 980, manzil `Chilonzor 12`.
- **Qadam:** Buyurtmani tasdiqlash → `READY` → `complete` (naqd 50 980).
- **Kutilgan:** Sotuv summasi `50 980` (yetkazish narxi ham ichida), `source = ONLINE`; kassa smena hisobotida shu summa; manzil buyurtmada saqlangan.

### ONL-130 — Topshirilgandan keyin bekor qilib bo'lmaydi · P2
- **Qadam:** `COMPLETED` buyurtmani `CANCELLED` qilishga urinish; sotuvni qaytarish oynasidan ko'rish.
- **Kutilgan:** `422 INVALID_STATUS_TRANSITION`; `reserved` o'zgarmaydi; qaytarish kerak bo'lsa faqat kassa qaytarish oqimi orqali.

## 5. Telegram (Mini App va xabarlar)

### TGL-201 — Xaridor: `start=s_<slug>` bilan Mini App · P0
- **Qadam:** iPhone va Android Telegram'da `t.me/<staging_bot>?start=s_baraka-test` havolasini ochish → bot xabari → "Do'konni ochish" tugmasi.
- **Kutilgan:** Bot do'kon nomi va tugmani yuboradi; tugma Mini App'ni ochadi (ichida `/s/baraka-test`), savatcha va buyurtma Telegram ichida ishlaydi; 375 px'da siljish yo'q; buyurtma so'rovida `telegramInitData` yuboriladi.

### TGL-202 — Mini App'dan buyurtmada chat bog'lanadi va holat xabarlari keladi · P0
- **Qadam:** Telegram Mini App'dan buyurtma berish (2 dona `Olma`, PICKUP); keyin paneldan `CONFIRMED`, `READY`, so'ng kassada `complete`.
- **Kutilgan:** Buyurtmada `telegramChatId` xaridor chatiga yozilgan, `source = "TELEGRAM"`; Telegram'ga har bosqichda xabar: tasdiqlandi → tayyor → topshirildi (buyurtma raqami va summa bilan); bekor qilinsa sabab bilan xabar; kassada yaratilgan sotuv `source = "ONLINE"`, sotuvda `orderId` buyurtmaga bog'langan.

### TGL-203 — Yaroqsiz `initData` · P1
- **Qadam:** `POST /api/public/stores/baraka-test/orders` ga `telegramInitData: "soxta-data"` bilan so'rov; Mini App'ni tashqi brauzerda ochib buyurtma berish.
- **Kutilgan:** Buyurtma `201` baribir qabul qilinadi, `telegramChatId = null`, holat xabarlari Telegram'ga ketmaydi; ilova yiqilmaydi, xatolik xaridorga ko'rinmaydi.

### TGL-204 — Xodim Telegram'ni ulaydi · P0
- **Oldin:** `Aziz` hali ulamagan (yoki `Dilnoza` uchun takrorlash).
- **Qadam:** Panel → profil → "Telegram'ni ulash" → `POST /api/telegram/link-code`; chiqqan havolani Telegram'da ochish → `Start` → `/start`.
- **Kutilgan:** `deepLink` `t.me/<bot>?start=link_<kod>`, `expiresAt` = +10 daqiqa; `Start` bosilgach `User.telegramChatId` to'ladi, bot "Ulandi: Aziz" deb javob beradi; bazada kod **hash** ko'rinishida, ochiq kod saqlanmaydi.

### TGL-205 — Kod bir marta va muddatli · P1
- **Qadam:** Ishlatilgan havolani yana ochish; yangi kod olib 11 daqiqa kutib ishlatish.
- **Kutilgan:** Ikkalasida ham `telegramChatId` o'zgarmaydi, bot "Kod eskirgan yoki ishlatilgan" deb javob beradi; panelda xato "Kod muddati tugagan, yangi kod oling".

### TGL-206 — Yangi buyurtma haqida xodimga xabar · P0
- **Oldin:** `Aziz` (OWNER) ulangan, `Dilnoza` (MANAGER) ulangan.
- **Qadam:** Vitrinadan yangi buyurtma berish.
- **Kutilgan:** `Aziz` va `Dilnoza` chatiga xabar: buyurtma raqami, xaridor ismi, tovarlar ro'yxati va miqdori, jami, `PICKUP`/`DELIVERY` + manzil; xabar 1 daqiqa ichida; ulamagan xodimga xabar **ketmaydi**.

### TGL-207 — Telegram'ni uzish · P2
- **Qadam:** Panelda "Uzish" (`DELETE /api/telegram/link`) → `204`; keyin yangi buyurtma berish.
- **Kutilgan:** `telegramChatId = null`; yangi buyurtma xabari kelmaydi; qayta ulash yana ishlaydi.

### TGL-208 — Xodim botni bloklagan · P2
- **Oldin:** `Aziz` botni bloklagan (yoki chatti o'chirilgan).
- **Qadam:** Yangi buyurtma berish; server javobini va logni tekshirish.
- **Kutilgan:** Buyurtma `201` yaratiladi, vitrina xaridorga xato ko'rsatmaydi; yuborish xatosi server logiga yoziladi; buyurtma paneldan baribir ko'rinadi.

### TGL-209 — Ikki xaridor xabarlari aralashmaydi · P1
- **Oldin:** Ikki turli Telegram akkaunt (A va B) Mini App'dan buyurtma bergan.
- **Qadam:** Paneldan faqat A buyurtmasini `CONFIRMED` qilish.
- **Kutilgan:** Faqat A chatiga xabar keladi; B ga xabar ketmaydi; A xabari B raqami/ismi bilan chiqmaydi.

### TGL-210 — iPhone va Android: Mini App ko'rinishi · P2
- **Qadam:** Ikkala telefonda Telegram Mini App'ni ochib: toifa chip'lari, qidiruv, savatcha paneli, buyurtma shakli, holat sahifasini ko'rish.
- **Kutilgan:** Ikkalasida ham 375 px ichida hamma tugma bosiladi, pastki tugma klaviatura chiqqanda yopilmaydi, savatcha paneli ekrandan chiqib ketmaydi, holat sahifasi 30 soniyada yangilanadi.

## 6. Tarif va bloklash chegaralari

### ONL-131 — FREE tarifdagi do'kon · P0
- **Oldin:** `Kichik Test` (`kichik-test`), tarif `FREE`, `onlineOrdersEnabled = true`.
- **Qadam:** `/s/kichik-test` ni ochish; `GET /api/public/stores/kichik-test`; `Nova` bilan buyurtma yuborishga urinish.
- **Kutilgan:** `acceptsOrders = false`; sahifada onlayn buyurtma o'chirilganligi haqida yozuv; so'rov `4xx` bilan rad etiladi (tarif ruxsat bermaydi — javobdagi **aniq xato kodini** natijaga yozib qo'yish; `docs/arxitektura.md` 7.11 dagi tarif tekshiruvi tartibiga qarab `PLAN_FEATURE_UNAVAILABLE` yoki `ORDERS_DISABLED`); buyurtma yaratilmaydi.

### ONL-132 — Bloklangan do'kon vitrinasi · P0
- **Oldin:** `Blok Test` (`blok-test`), `status = BLOCKED`.
- **Qadam:** `/s/blok-test` ni ochish; `GET /api/public/stores/blok-test`; `POST .../orders`.
- **Kutilgan:** `404`, "Do'kon topilmadi" sahifasi; buyurtma yaratilmaydi; do'kon nomi va tovarlari ochiq API'da chiqmaydi.

### ONL-133 — Onlayn sozlamani faqat OWNER o'zgartiradi · P2
- **Qadam:** `CASHIER` (`Sardor`) va `MANAGER` (`Dilnoza`) tokenlari bilan `PATCH /api/store` da `onlineOrdersEnabled` ni o'zgartirishga urinish; keyin OWNER (`Aziz`) bilan o'zgartirish.
- **Kutilgan:** CASHIER va MANAGER → `403 FORBIDDEN`, sozlama o'zgarmaydi; OWNER → `200 StoreSettings`, vitrina darhol yangi holatni ko'rsatadi (`GET /api/public/stores/baraka-test`); `onlineOrdersEnabled: true` qilinganda tarif tekshiriladi va `onlineBranchId` majburiy.

### ONL-134 — Bitta buyurtmada 30 qatordan ortiq bo'lmasin · P3
- **Qadam:** 31 xil tovar qatori bilan `POST /api/public/stores/baraka-test/orders` yuborish (masalan Postman/curl orqali, vitrina interfeysida emas).
- **Kutilgan:** `400 VALIDATION_ERROR`, buyurtma yaratilmaydi; 30 qator bilan `201`; 429 limiti bu sinovdan keyin hisobga olinadi (ONL-113 ga qarang).

