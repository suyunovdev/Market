# 06 · Smena ochish va yopish (`/pos/smena`)

**Kim uchun:** kassir, menejer, egasi · **Bajaruvchi:** Umidjon (T-39) · **O'lcham:** desktop, markazda 520 px modal

```text
SMENA OCHISH                        SMENANI YOPISH
+---------------------------------+ +--------------------------------+
| Smenani ochish                  | | Smenani yopish                 |
| Filial  [ Asosiy ▾ ]            | | Sotuvlar:        23 ta chek    |
| Boshlang'ich naqd               | |   naqd           1 250 000     |
| [ 0                        ]    | |   karta            980 000     |
| (kassadagi mavjud pul)          | | Ko'chirish        - 200 000    |
|                                 | | Qaytarish (naqd)  -  12 000    |
| [        Ochish        ]        | | Kutilgan naqd   = 1 038 000    |
|                                 | | Sanalgan naqd                   |
|                                 | | [ 1 030 000               ]    |
|                                 | | Farq:  -8 000 so'm (kam)      |
|                                 | | Izoh [ ........................ ]|
|                                 | | [ Bekor ]   [ Smenani yopish ] |
+---------------------------------+ +--------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Yopish oynasi raqamlari "Hisoblanmoqda…" skeleti bilan |
| **Bo'sh** | Smena ochiq bo'lsa "Smenani ochish" oynasi o'rniga smena kartasi: "Smena ochiq · 09:00 dan · kassir: Dilnoza" va [Smenani yopish] |
| **Xato** | "Sizda ochiq smena bor — avval uni yoping", "Farq bor — izoh yozing (majburiy)", "Sanalgan naqd kiritilmagan" |
| **Ma'lumot** | Yopilgach smena hisoboti: sotuvlar soni, turlari bo'yicha summalar, farq; "Z-hisobot" PDF yuklab olinadi |

## Eslatmalar

- **Kutilgan naqd** = boshlang'ich naqd + naqd sotuvlar + ko'chirish − naqd qaytarishlar.
- Farq ≠ 0 bo'lsa izoh yozish majburiy va farq menejerga ko'rinadi.
- Yopilgan smenadagi sotuvni qaytarish mumkin emas — yangi smenada "oldingi smenadan qaytarish" sifatida yoziladi.
