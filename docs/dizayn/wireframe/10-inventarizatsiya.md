# 10 · Inventarizatsiya (`/inventories`, `/inventories/:id`)

**Kim uchun:** egasi, menejer, omborchi · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop 1366×768

![Inventarizatsiya wireframe](./10-inventarizatsiya.svg)

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Ro'yxat/ sanash jadvali skeleti; [Yakunlash] "Tekshirilmoqda…" |
| **Bo'sh** | Inventarizatsiya yo'q: "Hali sanov o'tkazilmagan — [Yangi inventarizatsiya]"; qatorlar bo'sh bo'lsa: "Bu filialda faol tovar yo'q" |
| **Xato** | "8 qator hali sanalmagan — yakunlab bo'lmaydi", "Sanalgan miqdor manfiy bo'lmaydi", "Bu inventarizatsiya allaqachon yakunlangan" (409) |
| **Ma'lumot** | Sanoq qatorlari: kutilgan, sanalgan, farq; `Sanalgan 18 / 26`, farq badge'lari (0 / +2 / −2) |

## Eslatmalar

- **Kutilgan (expected)** — hujjat yaratilgandagi qoldiq; sanash davomida u o'zgarmaydi.
- **Farq** = sanalgan − kutilgan. Manfiy = yetishmayapti (qizil), musbat = ortiqcha (ko'k/sariq), 0 = mos.
- Yakunlashda har bir farqli qator uchun `ADJUSTMENT` harakati yoziladi va qoldiq sanalgan songa tenglashadi.
- Faqat bitta DRAFT inventarizatsiya bir vaqtda ochiq bo'lishi tavsiya etiladi (ikkinchisi ochilsa ogohlantirish).
- Sanashni qisman saqlash mumkin — qolganini keyin davom ettirish.
