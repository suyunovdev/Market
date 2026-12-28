# 12 · Hisobotlar (`/reports`)

**Kim uchun:** egasi, menejer (kassir ko'rmaydi) · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop

```text
+--------------------------------------------------------------+
| Hisobotlar                                                     |
| [ Sotuvlar ] [ Tovar qoldig'i ] [ Qarz ] [ Smena ] [ Kirim ] |
| Sana: [ 2026-12-01 ] — [ 2026-12-28 ]   Filial: [ Barchasi ▾ ]|
|                                              [ Excel yuklab olish ] |
|                                                                |
| +--------------------+  +--------------------+                 |
| | Tushum  12 450 000 |  | Cheklar: 342 ta    |                 |
| | Naqd 7 200 000     |  | O'rtacha chek      |                 |
| | Karta 4 800 000    |  | 36 400 so'm        |                 |
| | Qarz 450 000       |  | Qaytarish: 2 ta    |                 |
| +--------------------+  +--------------------+                 |
|                                                                |
| Kunlar bo'yicha jadval: Sana | Cheklar | Tushum | Naqd | Karta |
| 28.12   23   745 000   500 000   245 000                      |
| 27.12   31   890 000   ...                                    |
+--------------------------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Kartalar va jadval skeleti; eksport tugmasida "Tayyorlanmoqda…" |
| **Bo'sh** | "Bu davrda sotuv bo'lmadi — sanani o'zgartirib ko'ring"; qarz hisobotida qarz yo'q: "Qarzlar yo'q 🎉" |
| **Xato** | "Boshlanish sanasi tugash sanasidan keyin bo'lmasin", "Davr 1 yildan oshmasin", "Hisobot yuklanmadi — [Qayta urinish]" |
| **Ma'lumot** | Kartalar (tushum, cheklar, o'rtacha chek), kunlar jadvali, eksport havolasi |

## Eslatmalar

- Sana — foydalanuvchi vaqt zonasida (Toshkent, UTC+5), kun chegarasi `00:00–23:59`.
- Qaytarishlar tushumdan ayriladi; qaytarishlar soni alohida ko'rsatiladi (nima uchun tushum kamaygani ko'rinsin).
- Excel/CSV eksport — hisobotning ko'rinishi bilan bir xil ustunlar.
