# 05 · To'lov oynasi (kassa ustidagi modal)

**Kim uchun:** kassir · **Bajaruvchi:** Umidjon (T-39) · **O'lcham:** desktop, markazda 600 px modal

![To'lov oynasi wireframe](./05-tolov-oynasi.svg)

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | [Tasdiqlash] bosilgach: "Saqlanmoqda…" + aylanma belgi; oyna yopilmaydi, takror bosishga yo'l qo'yilmaydi |
| **Bo'sh** | Naqd maydoni bo'sh, qaytim `0 so'm`; "Qarzga" tabi mijoz tanlanmaguncha o'chiq (izoh: "Avval mijozni tanlang") |
| **Xato** | "Naqd qabul qilingan pul summadan kam", "Chegirma 5% dan oshdi — sabab va menejer kerak", "Mijoz qarz limiti oshdi" — modal ichida qizil lenta, oyna yopilmaydi |
| **Ma'lumot** | Naqd: qabul qilindi − jami = qaytim. Aralash to'lov: naqd + karta = jami. Tasdiqdan keyin oyna yopiladi, chek chiqadi |

## Eslatmalar

- To'lov turlari: **Naqd**, **Karta**, **O'tkazma** (bank o'tkazmasi), **Qarzga** (faqat mijoz tanlansa).
- "Aynan" tugmasi qabul qilingan maydonni jami summaga tenglashtiradi.
- Qarzga sotuvda mijoz tanlash majburiy; mijoz kartasida qarz qaysi chekdan qo'shilgani ko'rinadi.
- Enter = Tasdiqlash, Esc = Bekor qilish.
