# 02 · Ro'yxatdan o'tish — do'kon ochish (`/register`)

**Kim uchun:** yangi egasi (do'koni yo'q) · **Bajaruvchi:** Dalerjon (FE-1) · **O'lcham:** desktop, markazda 480 px karta

```text
+--------------------------------------------------------------+
|  Yangi do'kon ochish
|
|  Do'kon nomi   [ Nur Market                            ]
|  Havola (slug)  [ nur-market          ] .market.uz  (bo'sh ✓)
|  Egasi ismi     [ Muhammad                             ]
|  Telefon        [ +998 __ ___ __ __                    ]
|  Parol          [ ••••••••••••••              (kuch: o'rta) ]
|
|  [ ] Shartlarga roziman
|
|  [                DO'KON OCHISH                        ]
|
|  Hisobingiz bormi? Kirish
+--------------------------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Slug bandligi tekshirilayotganda maydon yonida kichik aylanma belgi; "Do'kon ochish" tugmasi bloklangan |
| **Bo'sh** | Barcha maydonlar bo'sh; slug avtomatik nomdan yasaladi ("Nur Market" → `nur-market`) |
| **Xato** | Maydon tagida qizil matn: "Bu havola band", "Telefon allaqachon ro'yxatda", "Parol kamida 8 belgi", "Shartlarga rozilik kerak" |
| **Ma'lumot** | Egasi sifatida `/dashboard` ochiladi, ichi bo'sh: birinchi tovarni qo'shishga taklif |

## Eslatmalar

- Slug — do'kon manzili: `nur-market.market.uz`. Faqat kichik lotin harf, raqam va `-`.
- Ro'yxatdan o'tganda bitta filial ("Asosiy filial") avtomatik yaratiladi.
- Birinchi kirishda 3 qadamli yo'l ko'rsatiladi: tovar → kirim → birinchi sotuv (qarang: `oqimlar.md`, 1-oqim).
