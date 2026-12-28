# 07 · Tovarlar ro'yxati va "Tovar qo'shish" drawer (`/products`)

**Kim uchun:** egasi, menejer · **Bajaruvchi:** Muhammad Majidov (T-29) · **O'lcham:** desktop

```text
+--------------------------------------------------------------+
| Tovarlar                              [ + Tovar qo'shish ]     |
| [ Qidiruv: nom / shtrix-kod      ]  [ Toifa ▾ ] [ Holat ▾ ]   |
|                                                                |
| Tovar            Toifa     Birlik  Sotuv narxi  Qoldiq  Holat |
| Sut 1 L          Ichimlik  dona    12 000       22      ✓     |
| Olma             Meva     kg       9 000        2       Kam   |
| Non              Non      dona     4 000        0       Tugadi|
| ... (25 tadan 1 sahifa)                 < 1 2 3 >              |
+--------------------------------------------------------------+

DRAWER (o'ngdan 480 px, fon qoraygan):
+--------------------------------------------+
| Tovar qo'shish                        ✕    |
| Nom         [                          ]   |
| Toifa       [ Tanlang ▾ ]   (+ yangi)      |
| Birlik      (dona) (kg) (litr) (metr)      |
| Sotuv narxi [ 12 000 so'm            ]     |
| Shtrix-kod  [ ]  yoki [ Skanerla ]         |
| Minimal qoldiq [ 5                   ]     |
| Rasm        [ rasm yuklash (ixtiyoriy) ]   |
|                                            |
| [ Bekor ]             [ Saqlash ]          |
+--------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Jadval o'rnida 6 qatorli skelet; drawer saqlashda "Saqlanmoqda…" |
| **Bo'sh** | "Hali tovar yo'q" rasmi + "[Birinchi tovarni qo'shish]" tugmasi; qidiruv natijasi bo'lmasa: "Topilmadi — boshqa nom bilan izlang" |
| **Xato** | "Bu shtrix-kod boshqa tovarda bor", "Nom kiritilmagan", "Narx 0 dan katta bo'lishi kerak" — maydon tagida qizil matn |
| **Ma'lumot** | Jadval: 25 qator/sahifa, kam qolgan tovar "Kam" belgisi bilan; qatordan drawer tahrirlash rejimida ochiladi |

## Eslatmalar

- Birlik tanlanganda miqdor qoidasi shunga moslashadi: `dona` — faqat butun son, `kg/litr/metr` — kasrli mumkin.
- Tovarni o'chirish o'rniga **arxivlash** (faol = yo'q): o'tmishdagi cheklar buzilmaydi.
- Shtrix-kod — ixtiyoriy, lekin bir do'konda takrorlanmasligi kerak (409 xato).
