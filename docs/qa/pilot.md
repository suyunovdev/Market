# Pilot cheklisti va kassir yo'riqnomasi (T-78)

Bu hujjat **ikki qismdan** iborat:
1. **Do'konda o'rnatish cheklisti** — pilotni boshlashdan oldin texnik va sozlama tekshiruvi (`T-79` / `T-80`).
2. **Kassir uchun 1 sahifalik yo'riqnoma** — chop etib kassa yoniga qo'yish uchun.

> **Xavfsizlik eslatmasi:** bu faylda va skrinshotlarda parol, token, server kirish ma'lumoti yoki haqiqiy mijoz ma'lumoti yozilmaydi.

---

## 1. Do'konda o'rnatish va tekshirish cheklisti

### A. Qurilma va brauzer
- [ ] Kompyuter / noutbuk elektr tarmog'iga ulangan, ekran avtomatik o'chish vaqti qulay qilib sozlangan
- [ ] **Google Chrome** yoki **Microsoft Edge** (yangilangan versiya) o'rnatilgan
- [ ] Production manzili (`https://<domen>/login`) ochiladi, xavfsizlik (HTTPS qulf) belgisi bor
- [ ] Brauzer xatcho'plari (bookmarks) qatoriga **Market** qo'yilgan
- [ ] Klaviatura tili standarti — **inglizcha (EN)** (shtrix-kod skaneri noto'g'ri belgi kiritmasligi uchun)

### B. Chek printeri (80 mm termal)
- [ ] Printer elektrga va kompyuterga (USB yoki tarmoq) ulangan, yashil indikator yonib turibdi
- [ ] Printer drayveri o'rnatilgan va operatsion tizimda **standart printer** qilib belgilangan
- [ ] Qog'oz ruloni (80 mm) to'g'ri solingan, zaxira rulon bor
- [ ] Market sozlamalarida (`/settings`) chek kengligi **80 mm** (`receiptWidth = 80`) va do'kon nomi/telefoni/izohi to'g'ri
- [ ] Brauzer chop etish oynasida: qog'oz o'lchami 80 mm, *Headers and footers* **o'chirilgan**, *Margins* **None / Minimal**
- [ ] Sinov cheki chop etildi: matn, jami summa, qaytim va chek raqami kesilmasdan chiqdi

### C. USB shtrix-kod skaneri
- [ ] Skaner USB portga ulangan, sinov signal (ovoz/chiroq) beryapti
- [ ] Skaner **klaviatura rejimi (HID)** da va oxirida **Enter** yuboradi
- [ ] Kassa ekranida (`/pos`) sinov tovari shtrix-kodi o'qilganda tovar savatchaga 1 dona qo'shildi
- [ ] Ketma-ket 2 marta o'qilganda miqdor 2 bo'ldi
- [ ] Noma'lum shtrix-kod o'qilganda tizim qotmaydi, tushunarli xabar chiqadi

### D. Internet va barqarorlik
- [ ] Do'kon Wi-Fi yoki kabel interneti barqaror ishlayapti (`https://<domen>/api/health` → `ok`)
- [ ] Zaxira internet tayyor (masalan, telefondan hotspot ulash tekshirilgan)
- [ ] Internet uzilib qaytganda "Tasdiqlash" qayta bosilsa, **bitta chek** yaratilishi tushuntirilgan

### E. Do'kon sozlamalari va boshlang'ich tayyorgarlik
- [ ] Do'kon va asosiy filial yaratilgan; tarif va cheklovlar tekshirilgan
- [ ] Xodimlar (`OWNER`, `MANAGER`, `CASHIER`, `STOREKEEPER`) qo'shilgan va har biri o'z parolini almashtirgan
- [ ] Kassir va omborchi faqat o'z filialiga biriktirilgan; kassir tannarxni ko'rmaydi
- [ ] Kassir chegirma chegarasi (`cashierMaxDiscountPercent`) va manfiy qoldiq sozlamasi (`allowNegativeStock`) ega bilan kelishilgan
- [ ] Boshlang'ich tovarlar (shtrix-kod, birlik, narx) va qoldiq (kirim orqali) kiritilgan
- [ ] Onlayn vitrina ishlatilsa: `onlineOrdersEnabled`, `onlineBranchId` va Telegram ulash tekshirilgan

### F. Pilot oldi jonli sinov (10 daqiqa)
- [ ] Sinov smena ochildi (boshlang'ich naqd pul bilan)
- [ ] 1 ta naqd sotuv, 1 ta aralash to'lov va 1 ta chek chop etish o'tkazildi
- [ ] 1 ta qaytarish qilindi va qoldiq qaytganini tekshirildi
- [ ] Smena yopildi: kutilgan naqd va farq to'g'ri chiqdi
- [ ] Sinov ma'lumotlari bo'yicha do'kon egasi bilan kelishildi

---

## 2. Kassir uchun 1 sahifalik yo'riqnoma

*(Ushbu bo'limni alohida varaqqa chop etib, kassa yoniga osib qo'ying.)*

### 1) Ishga kirish va smena ochish
1. Brauzerda **Market** ni oching, telefon raqamingiz va parolingiz bilan kiring.
2. **Smena** (`/pos/shift`) bo'limiga o'ting.
3. Kassadagi naqd pulni sanab, **"Boshlang'ich naqd"** maydoniga yozing va **"Smenani ochish"** tugmasini bosing.
> *Ochiq smenasiz sotuv, naqd qaytarish va kassadan naqd xarajat qilib bo'lmaydi.*

### 2) Sotuv qilish (`/pos`)
1. Tovarni **skaner** bilan o'qing (yoki nomi / shtrix-kodi bilan qidiring).
2. **Kilogrammli** tovar bo'lsa — miqdorni kiriting (masalan, `1.250`).
3. **Chegirma** bersangiz — chegaradan oshmang va **sababini** albatta yozing.
4. **"To'lov"** ni bosing va usulni tanlang:
   - **Naqd:** mijoz bergan summani kiriting — qaytim ekranda chiqadi.
   - **Karta / O'tkazma:** summani tekshiring.
   - **Aralash:** masalan, bir qismi naqd, bir qismi karta (jami summa chek summasiga teng bo'lishi kerak).
   - **Qarzga:** albatta **mijozni tanlang**. Limitdan oshsa, tizim ruxsat bermaydi.
5. **"Tasdiqlash"** ni bir marta bosing → chek chiqadi → qaytim va chekni mijozga bering.
> **Internet uzilib qolsa:** oynani yopmang, internet qaytgach **"Tasdiqlash"** ni yana bosing — ikki marta chek chiqmaydi.

### 3) Qaytarish (`/sales`)
1. **Sotuvlar** bo'limidan kerakli chekni raqami bo'yicha toping.
2. **"Qaytarish"** tugmasini bosing, qaytadigan tovar va miqdorni tanlang.
3. **Sababini** va pul qaytarish usulini (`Naqd`, `Karta`, `O'tkazma` yoki `Qarzdan ayirish`) ko'rsating.
4. Tasdiqlang va qaytarish chekini bering.
> *Kassir faqat o'zining **joriy ochiq smenasidagi** sotuvni qaytara oladi. Oldingi kun chekini menejer yoki ega qaytaradi.*

### 4) Onlayn buyurtma (agar do'konda yoqilgan bo'lsa, `/orders`)
1. Yangi buyurtmani oching va tovar borligini tekshiring → **"Tasdiqlash"** (tovar band bo'ladi).
2. Yig'ib bo'lgach → **"Tayyor"**.
3. Mijoz kelganda to'lovni olib **"Topshirish"** ni bosing *(onlayn buyurtma qarzga berilmaydi)*.

### 5) Kassadan naqd xarajat (kerak bo'lsa, `/expenses`)
1. Toifani tanlang (masalan, `Transport`), summa va izoh yozing.
2. Faqat **naqd** va **joriy smenadan** belgilab saqlang — smena yopishda tizim uni o'zi ayiradi.

### 6) Smenani yopish (`/pos/shift`)
1. Kun oxirida kassadagi hamma naqd pulni sanang.
2. **"Smenani yopish"** ni bosib, sanalgan summani kiriting.
3. Agar **farq** (ortiqcha yoki kamomad) chiqsa, sababini izohga yozib, darhol **do'kon egasiga** ayting.
4. Akkauntingizdan **"Chiqish"** tugmasi bilan chiqing.

### Tez eslatma
- Parolingizni **hech kimga bermang** — har bir sotuv sizning nomingizga yoziladi.
- Skaner ishlamasa — USB simini tekshiring va klaviatura tili **EN** ekanini ko'ring.
- Printer chek chiqarmasa — qog'oz tugamaganini va printer yoqilganini tekshiring.

---

## 3. Muammo bo'lsa kimga qo'ng'iroq qilinadi?

*(Pilotdan oldin haqiqiy kontaktlar do'kon egasiga shaxsiy xabarda beriladi — bu yerga yozilmaydi.)*

| Kim | Qachon murojaat qilinadi | Aloqa |
| --- | --- | --- |
| **Do'kon egasi** | Chegirma chegarasi, qarz limiti, smena farqi, eski chekni qaytarish | `<do'kon egasi telefoni>` |
| **Texnik qo'llab-quvvatlash / QA** (Muhammad Tovboyev) | Skaner, chek printeri, yo'riqnoma, tushunarsiz ekran xatosi | `<telefon / Telegram>` |
| **Mentor / PM** (Ilyos Suyunov) | Sayt umuman ochilmasa, pul/qoldiq noto'g'ri chiqsa, **kritik xato** | `<telefon / Telegram>` |

**Qo'ng'iroq qilganda ayting:** (1) qaysi sahifa (`Kassa`, `Smena`, `Qaytarish`), (2) qaysi tugmani bosdingiz, (3) ekrandagi xato matni yoki rasmi *(parol va mijoz ma'lumoti ko'rinmagan holda)*.
