# 13 · Onlayn buyurtmalar (`/orders`)

**Kim uchun:** egasi, menejer, kassir · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop (telefonda ham ochiladi)

```text
+--------------------------------------------------------------+
| Buyurtmalar                                                   |
| [ Yangi (2) ] [ Tasdiqlangan ] [ Tayyor ] [ Barchasi ]        |
| [ Qidiruv: #raqam / mijoz ismi ]                              |
|                                                                |
| #1042 · Dilnoza · 90 123 45 67   Olib ketish · 14:20          |
|   2 x Non 4 000 · 1 x Sut 12 000        Jami 22 000 so'm      |
|   [ Bekor qilish ]                 [ Tasdiqlash ]  (14:52)    |
|                                                                |
| #1041 · Sardor · 91 222 33 44    Yetkazish · Chilonzor        |
|   3 x Olma 9 000                                          ... |
+--------------------------------------------------------------+

DETAIL DRAWER (o'ngdan 480 px):
+--------------------------------------------+
| Buyurtma #1042                    YANGI    |
| Mijoz: Dilnoza · +998 90 123 45 67         |
| Olib ketish · 14:20 · "Tezroq bo'lsa yaxshi"|
|                                            |
| Tovar          Miqdor   Narx     Summa     |
| Non            2        4 000    8 000     |
| Sut 1 L        1        12 000   12 000    |
| Jami: 22 000 so'm                          |
| Qoldiq band: 1 ta (Sut 1 L)                |
|                                            |
| [ Rad etish ]   [ Tasdiqlash ]             |
+--------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Buyurtma kartalari skeleti; yangi buyurtma Telegram orqali kelganda ro'yxat avtomatik yangilanadi (har 30 soniya) |
| **Bo'sh** | "Hozircha yangi buyurtma yo'q"; vitrina o'chiq bo'lsa: "Onlayn buyurtmalar o'chiq — Sozlamalarda yoqing" |
| **Xato** | "Bu buyurtma allaqachon tasdiqlangan/bekor qilingan" (409), "Tovar tugab qolgan — [Bekor qilish]" |
| **Ma'lumot** | Status tablari, har kartada holat, vaqt, summa; detail drawer da qatorlar va band qilingan qoldiq |

## Eslatmalar

- Holatlar zanjiri: `YANGI → TASDIQLANGAN → TAYYOR → YAKUNLANGAN`, istalgan paytda `BEKOR QILINGAN` (sabab bilan).
- Tasdiqlashda qoldiq **band qilinadi** (sotilmaydi hali); bekor qilinsa band bo'shaydi.
- YAKUNLASH kassada bo'ladi: ochiq smena + to'lov → `source = ONLINE` sotuv yaratiladi.
- "Yangi" buyurtmani uzoq vaqt (masalan 15 daqiqa) tasdiqlamasa — eslatma xabari.
