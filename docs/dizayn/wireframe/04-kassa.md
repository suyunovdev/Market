# 04 · Kassa (`/pos`)

**Kim uchun:** kassir, egasi, menejer · **Bajaruvchi:** Umidjon (T-39) · **O'lcham:** desktop 1366×768 (planshet ham)

![Kassa wireframe](./04-kassa.svg)

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Tovar kartalari o'rnida 8 ta kulrang skelet; savatcha paneli "Yuklanmoqda…" |
| **Bo'sh** | Savatcha bo'sh: "Tovarni skaner qiling yoki qidiruvdan tanlang". Tovar topilmasa: "Bunday tovar topilmadi" |
| **Xato** | Qoldiq yetmasa: "Qoldiq yetarli emas: 2 dona bor" (qizil lenta, tovar savatchaga qo'shilmaydi). Smena yopiq bo'lsa butun ekran ustida: "Smena ochilmagan — [Smena ochish]" |
| **Ma'lumot** | Savatcha: 3 qator, chegirma, jami `50 625 so'm`; [To'lov (F2)] bosilganda 05 oyna ochiladi |

## Eslatmalar

- Skaner — klaviaturadan tez kiritish: kod kelib Enter bosilganda tovar darhol savatchaga tushadi.
- Savatchadagi miqdorni `+ / −` bilan o'zgartirish; qoldiqdan oshirib bo'lmaydi.
- To'lovdan keyin savatcha tozalanadi va "Chek chiqarish" tugmasi ko'rinadi (80 mm PDF).
- Bitta sotuvni ikki marta yubormaslik uchun har to'lovda alohida `Idempotency-Key` yuboriladi.
