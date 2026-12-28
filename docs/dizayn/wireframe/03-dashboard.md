# 03 · Bosh sahifa (`/dashboard`)

**Kim uchun:** egasi, menejer · **Bajaruvchi:** Dalerjon (FE-1) · **O'lcham:** desktop 1366×768

![Bosh sahifa wireframe](./03-dashboard.svg)

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | 4 karta va grafik o'rnida kulrang skelet (joy egallovchi) bloklar |
| **Bo'sh** | Yangi do'konda: "Hali sotuv yo'q" kartasi + **[Birinchi tovarni qo'shish]** va **[Kirim kiritish]** tugmalari; kartalar `0` |
| **Xato** | Karta o'rnida "Ma'lumot yuklanmadi" + [Qayta urinish]. O'ngda "Smena ochilmagan" eslatmasi (agar smena yopiq bo'lsa) |
| **Ma'lumot** | Bugungi tushum, cheklar soni, o'rtacha chek, qarz jami; 7 kunlik grafik; "Kam qolgan tovarlar" (qoldiq ≤ minimal); oxirgi 5 sotuv |

## Eslatmalar

- Karta bosilganda o'sha bo'limga o'tadi: tushum → `/reports`, qarz → `/customers?debt=1`, kam qolgan → `/stock?low=1`.
- "Smena ochiq" belgisi kassada smena ochiq bo'lsa yonadi; bosilsa smena sahifasiga o'tadi.
- Kpi sonlar pul formati bilan: `2 450 000 so'm` (bo'sh joy ajratgich, `so'm` so'zi bilan).
