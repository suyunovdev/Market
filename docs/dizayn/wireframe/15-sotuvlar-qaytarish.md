# 15 · Sotuvlar ro'yxati va qaytarish (`/sales`, `/sales/:id`)

**Kim uchun:** egasi, menejer, kassir · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop

```text
+--------------------------------------------------------------+
| Sotuvlar                                                       |
| Sana: [ 28.12.2026 ]   [ To'lov: barchasi ▾ ] [ Kassir ▾ ]    |
| [ Qidiruv: chek # / mijoz / summa ]                            |
|                                                                |
| Chek     Vaqt   Kassir   To'lov  Summa      Holat             |
| #341     14:32  Aziza    Naqd    50 625     ✓                   |
| #340     12:10  Aziza    Qarz    80 000     Qaytarilgan (qism)  |
| #339     10:05  Aziza    Karta   120 000    Qaytarilgan (to'liq)|
+--------------------------------------------------------------+

QAYTARISH OYNASI (chek #340):
+--------------------------------------------+
| Sotuv #340 — qaytarish                ✕    |
| Sana: 27.12.2026 · Kassir: Aziza            |
|                                            |
| Tovar     Sotilgan  Qaytarilgan  Qaytarish |
| Olma      5 kg      1 kg         [ 2 ] kg  |
| Sut 1 L   2 dona    0            [ 0 ]     |
|                                            |
| Sabab: [ Mijoz qaytardi ▾ ]   Izoh [ ]     |
| Pul qaytarish: (naqd) (karta) (qarzga)     |
|                                            |
| Qaytariladigan summa: 18 000 so'm          |
| [ Bekor ]              [ Qaytarishni saqlash ] |
+--------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Ro'yxat skeleti; qaytarish yuborilganda tugma "Saqlanmoqda…" |
| **Bo'sh** | "Bu kunda sotuv bo'lmadi — sanani o'zgartiring"; qaytariladigan qator yo'q: "Bu chekda hammasi qaytarilgan" |
| **Xato** | "Qaytarilgan miqdor sotilgandan ko'p", "Smena ochilmagan", "Qaytarish muddati (30 kun) o'tgan", "Mijoz qarzida bu summa yo'q" |
| **Ma'lumot** | Cheklar jadvali, holati (qaytarilgan/qisman), qaytarish oynasida qolgan miqdor va summa |

## Eslatmalar

- Qaytarish — chek bo'yicha: miqdor sotilgan−avval qaytarilganidan oshmasin; summa chegirma ulushiga mos.
- Naqd qaytarish faqat ochiq smenada; karta o'tkazmasi — karta terminallari orqali qo'lda.
- Qarzdan ayirish: mijoz qarzida shu summa bo'lsa ishlaydi (qarz kamayadi).
- Qaytarilgan qoldiq omborga qaytadi (qo'lda qaror: "sotuvga qaytdi" belgisi ixtiyoriy).
