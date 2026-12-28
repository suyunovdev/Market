# 01 · Kirish (`/login`)

**Kim uchun:** kirmagan foydalanuvchi · **Bajaruvchi:** Dalerjon (FE-1) · **O'lcham:** desktop, markazda 400 px karta

```text
+--------------------------------------------------------------+
|  Market — do'koningizga kirish
|
|  Telefon  [ +998 __ ___ __ __                      ]
|  Parol    [ ••••••••••••••••                  (ko'z) ]
|
|  [                    KIRISH (Enter)                      ]
|
|  Parolni unutdingizmi?     Hisobingiz yo'qmi? — Ro'yxatdan o'tish
+--------------------------------------------------------------+
```

## 4 holat

| Holat | Ekranda nima ko'rinadi |
| --- | --- |
| **Yuklanmoqda** | Tugma "Kirilmoqda…" + aylanma belgi, forma maydonlari bloklanadi |
| **Bo'sh** | Maydonlar bo'sh, "Kirish" tugmasi o'chiq (telefon yoki parol to'lmaguncha) |
| **Xato** | Forma ustida sarlavha: "Telefon yoki parol noto'g'ri". Tarmoq xatosi: "Server bilan aloqa yo'q — qayta urinib ko'ring" + "Qayta urinish" tugmasi |
| **Ma'lumot** | To'g'ri bo'lsa yo'naltiriladi: egasi/menejer → `/dashboard`, kassir → `/pos` |

## Eslatmalar

- Telefon har doim `+998` bilan boshlanadi, qavslar avtomatik qo'yiladi.
- 5 marta ketma-ket xato → 1 daqiqa kutish (backend qoidasi).
- "Parolni unutdingizmi?" — T-18 doirasida; tayyor bo'lmaguncha havola ko'rinmaydi.
