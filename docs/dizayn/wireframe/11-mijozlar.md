# 11 · Mijozlar ro'yxati va mijoz kartasi (`/customers`, `/customers/:id`)

**Kim uchun:** egasi, menejer, kassir · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop

```text
+--------------------------------------------------------------+
| Mijozlar                              [ + Mijoz qo'shish ]    |
| [ Qidiruv: ism / telefon          ]  [ Qarzi bor ☐ ]          |
|                                                                |
| Ism            Telefon           Qarz        Oxirgi xarid     |
| Aziza Karimova +998 90 123 45 67 450 000    28.12            |
| Botir Ali      +998 91 222 33 44 120 000    21.12            |
| (qarz 0 → yashil "Qarz yo'q")                                 |
+--------------------------------------------------------------+

MIJOZ KARTASI (/customers/:id):
+--------------------------------------------------------------+
| <- Mijozlar          Aziza Karimova        [ Tahrirlash ]     |
| +998 90 123 45 67 · Qarz: 450 000 so'm · Limit: 1 000 000     |
| [ Qarzni to'lash ]   [ Sotuv tarixi ]                          |
|                                                                |
| Sana      Hujjat        Tur       Summa     Qarz o'zgarishi   |
| 28.12     Sotuv #341   Qarzga    80 000    +80 000 → 450 000  |
| 26.12     To'lov #12   Naqd      50 000    −50 000 → 370 000  |
+--------------------------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Ro'yxat/karta skeleti; to'lov oynasida "Saqlanmoqda…" |
| **Bo'sh** | "Hali mijoz yo'q — [Birinchi mijozni qo'shish]"; mijoz tarixi bo'sh: "Bu mijoz hali xarid qilmagan"; qarzi 0: "Qarzi yo'q" |
| **Xato** | "Telefon formati noto'g'ri", "Bu telefon bilan mijoz allaqachon bor" (409), to'lovda "Summa qarzdan ko'p" |
| **Ma'lumot** | Ro'yxat: qarz ustuni va qidiruv; kartada qarz qoldig'i, limit, hujjatlar tarixi |

## Eslatmalar

- Mijoz qarzi — chek/hujjatlar yig'indisi: qarzga sotuv (+), to'lov (−), qarzdan ayirib qaytarish (−).
- Qarz limiti oshsa kassada qarzga sotish bloklanadi (xato matni to'lov oynasida).
- Telefon — mijozning yagona kaliti (bir do'konda takrorlanmas).
- "Qarzni to'lash" — kichik oyna: summa, usul (naqd/karta), sana; smena ochiq bo'lsa kassa smenasiga tushadi.
