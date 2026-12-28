# Wireframe'lar — 14 ekran + qaytarish

T-08 doirasidagi ekran sxemalari. **Har ekranda 4 holat** bor: yuklanmoqda, bo'sh, xato, ma'lumot.

- Asosiy 6 ekran — **SVG rasm** (`.svg` faylni brauzerda yoki GitHub'da oching).
- Qolganlari — **matnli sxema** (monospace, `text` blokida).

## Ekranlar xaritasi

| # | Ekran | Marshrut | Fayl | Sxema | Kim uchun |
| --- | --- | --- | --- | --- | --- |
| 01 | Kirish | `/login` | [01-kirish.md](./01-kirish.md) | matn | kirmagan |
| 02 | Ro'yxatdan o'tish — do'kon ochish | `/register` | [02-royxatdan-otish.md](./02-royxatdan-otish.md) | matn | kirmagan |
| 03 | Bosh sahifa (dashboard) | `/dashboard` | [03-dashboard.md](./03-dashboard.md) | **SVG** | egasi, menejer |
| 04 | Kassa (POS) | `/pos` | [04-kassa.md](./04-kassa.md) | **SVG** | kassir |
| 05 | To'lov oynasi | kassa ustida | [05-tolov-oynasi.md](./05-tolov-oynasi.md) | **SVG** | kassir |
| 06 | Smena ochish / yopish | `/pos` modali | [06-smena-ochish-yopish.md](./06-smena-ochish-yopish.md) | matn | kassir |
| 07 | Tovarlar + drawer | `/products` | [07-tovarlar.md](./07-tovarlar.md) | matn | egasi, menejer |
| 08 | Kirim hujjati | `/receipts/new` | [08-kirim.md](./08-kirim.md) | **SVG** | egasi, menejer |
| 09 | Qoldiq | `/stock` | [09-qoldiq.md](./09-qoldiq.md) | matn | egasi, menejer |
| 10 | Inventarizatsiya | `/inventories/:id` | [10-inventarizatsiya.md](./10-inventarizatsiya.md) | **SVG** | egasi, menejer |
| 11 | Mijozlar + mijoz kartasi | `/customers` | [11-mijozlar.md](./11-mijozlar.md) | matn | egasi, menejer, kassir |
| 12 | Hisobotlar | `/reports` | [12-hisobotlar.md](./12-hisobotlar.md) | matn | egasi, menejer |
| 13 | Onlayn buyurtmalar | `/orders` | [13-buyurtmalar.md](./13-buyurtmalar.md) | matn | egasi, menejer, kassir |
| 14 | Vitrina — mobil | `/s/:slug` | [14-vitrina-mobil.md](./14-vitrina-mobil.md) | **SVG** | xaridor |
| 15 | Sotuvlar + qaytarish | `/sales` | [15-sotuvlar-qaytarish.md](./15-sotuvlar-qaytarish.md) | matn | egasi, menejer, kassir |

Oqimlar bilan bog'lanish: [../oqimlar.md](../oqimlar.md)

## Belgi (legenda)

| Belgi | Ma'nosi |
| --- | --- |
| `[ ... ]` | tugma yoki kiritish maydoni |
| `[ ... ▾ ]` | tanlash ro'yxati (select) |
| `( ... )` | radio / tab (tanlov) |
| `☐` / `☑` | belgilash katakchasi |
| `+` | qo'shish havolasi (masalan `+ Tovar qo'shish`) |
| `✕` | yopish |
| `▭` | rasm / skelet o'rni |
| `...` | qatorning davomi (to'liq ro'yxat kitobda) |

## O'lchamlar va umumiy qoidalar

- Desktop: **1366×768** (eng tor qo'llab-quvvatlanadigan ekran); kontent markazi 1140 px dan oshmaydi.
- Vitrina: **375×812** (mobil birinchi).
- Sidebar: 200 px, yuqori panel 56 px.
- Ranglar — wireframe'da faqat kulrang; rangli tokenlar (T-09) keyin qo'llanadi.
- Har bir xato **qayerda** ko'rinishini yozamiz: maydon tagida yoki forma/oyna tepasida (toast).
- Raqamlar formati: pul `1 026 000 so'm` (bo'sh joy bilan ajratilgan), miqdor birlik bilan (`2 kg`, `3 dona`).
