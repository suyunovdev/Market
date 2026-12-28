# 08 · Kirim hujjati (`/receipts/new`, `/receipts/:id`)

**Kim uchun:** egasi, menejer · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop 1366×768

![Kirim wireframe](./08-kirim.svg)

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Hujjat ochilganda maydonlar va jadval skeleti; [O'tkazish] tugmasi "O'tkazilmoqda…" |
| **Bo'sh** | Yangi kirim: qatorlar jadvali bo'sh, "Tovar qo'shish" uchun bo'sh qator; jami `0 so'm`; [O'tkazish] o'chiq |
| **Xato** | "Miqdor 0 dan katta bo'lishi kerak", "Kirim narxi kiritilmagan", "Tovar tanlanmagan", "Bu hujjat allaqachon o'tkazilgan" (409) |
| **Ma'lumot** | 3 qator, jami `1 026 000 so'm`; [O'tkazish] dan keyin holat `POSTED` va hujjat tahrirlanmaydi |

## Eslatmalar

- Ikki holat: **DRAFT (qoralama)** — tahrirlash mumkin; **POSTED (o'tkazilgan)** — qoldiq oshdi, tahrir yo'q.
- O'tkazilganda qoldiq va o'rtacha tannarx yangilanadi (TZ §7.3).
- Tovar qidiruvida mavjud tovar tanlanadi; yangi tovar bo'lsa "Tovar qo'shish" oynasi ochiladi.
- Bekor qilish — menejer huquqi, teskari harakat (`ADJUSTMENT`) sifatida yoziladi.
