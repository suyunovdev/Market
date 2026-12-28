# TZ: Behruzbek — Backend-1 (yetakchi)

| | |
| --- | --- |
| **Rol** | Backend yetakchisi: tariflar va limitlar, super-admin, Telegram bot |
| **Modullar** | `plans/`, `admin/`, `telegram/` |
| **Review juftligi** | Husanjon (siz uning PR'larini, u sizning PR'laringizni ko'radi) |
| **Albatta o'qing** | [arxitektura.md](../arxitektura.md) — 4, 6, 7.1, 7.2, 7.12, 9, 10-bo'limlar; [api.md](../api.md) — 2, 4.1, 4.2, 4.13, 4.14 |

Sizda platformaning uchta "boshqaruv" qismi: tariflar va limitlar (kim nechta filial, xodim va tovar qo'sha oladi), super-admin API'si va Telegram bot. Limit yoki bloklashdagi xato — do'kon egasining puli va ishonchi, shuning uchun har birida **test majburiy**.

> **28.12 dagi taqsimot:** T-05 Husanjonga, T-11 Jahongirga, T-12 va T-13 Muhammadaliga o'tdi; T-04 ni Ilyos darsda o'tadi. Sizda T-26, T-43, T-57 va T-70 qoldi. T-05 bo'yicha yozgan qoralamangiz bo'lsa — branch'ingizga push qilib, Husanjonga yozing: u shundan davom etadi.

## Tasklar

| ID | Task | Kontrakt | Muddat | Sizni kim kutadi |
| --- | --- | --- | --- | --- |
| T-26 | Tariflar va limitlar | 04.01 | 08.01 | Dalerjon (T-36), o'zingiz (T-43) |
| T-43 | Super-admin API | 12.01 | 15.01 | Dalerjon (T-49) |
| T-57 | Telegram bot | 19.01 | 24.01 | Muhammad Majidov (T-63), Dalerjon (T-62), Husanjon (T-59) |
| T-70 | Xatolarni tuzatish: auth, tenant, tarif, bot | — | 31.01 | Pilot |

---

## T-26 · Tariflar va limitlar · 08.01 (kontrakt 04.01)

**Maqsad:** tarif bo'yicha cheklovlar. Qoidalar — `arxitektura.md` 7.2, endpoint'lar — `api.md` 4.2.

1. `plans/plans.ts` — 7.2-jadval (T-03 da Ilyos tasdiqlagan qiymatlar), bitta joyda.
2. `PlanLimitsService`:
   - `getEffectivePlan(store)` — muddat o'tgan bo'lsa `FREE`;
   - `getUsage(storeId)` — faol filiallar, faol xodimlar, faol tovarlar soni;
   - `assertCanAdd(storeId, 'branches' | 'users' | 'products', tx?)` → `422 PLAN_LIMIT_REACHED`;
   - `assertFeature(storeId, 'onlineOrders' | 'import')` → `422 PLAN_FEATURE_UNAVAILABLE`.
3. Limit chaqiruvlarini qo'shish: filial yaratish (Jahongir, `store/`), xodim yaratish va blokdan chiqarish (Jahongir, `users/`), tovar yaratish va faollashtirish (Husanjon, `catalog/`). O'zingiz kichik PR qilasiz, egalari review qiladi.
4. `GET /api/plans` (ochiq) va `GET /api/store/plan`.
5. `Me.store.effectivePlan` ni haqiqiy qiymatga ulang.

**Testlar:** unit — muddat o'tgan → `FREE`; limit chegarasida (199 → ruxsat, 200 → `422`); nofaol tovar limitga kirmaydi. E2E — FREE do'konda 3-xodim → `422`.

**Qayerdan boshlash:** `plans.ts` va `getEffectivePlan` dan boshlang — ular toza funksiyalar, testlash oson.

**Qabul mezoni**

- [ ] Limitga yetganda yangi qo'shish `422`, mavjud ma'lumot tegilmaydi
- [ ] Sinov muddati o'tgan do'kon FREE limitlarida ishlaydi
- [ ] FREE tarifda onlayn savdo va import yopiq
- [ ] `GET /store/plan` da foydalanish (`usage`) to'g'ri

## T-43 · Super-admin API · 15.01 (kontrakt 12.01)

**Maqsad:** platforma egasi do'konlarni boshqaradi. Endpoint'lar — `api.md` 4.14.

1. Hamma endpoint `@Roles('SUPER_ADMIN')`. Xom `PrismaService` ishlatiladi (do'konlararo so'rovlar), lekin **faqat** 4.14 dagi maydonlar qaytadi — savdo summasi, mijozlar va tovarlar ro'yxati yo'q.
2. Ro'yxatda `usage` va `salesLast30d` — bitta so'rov bilan (`groupBy`), har do'kon uchun alohida so'rov emas (N+1 yo'q).
3. **Tarif berish:** tranzaksiyada `SubscriptionPayment` + `plan` + `planExpiresAt = max(hozir, eski muddat) + months`. Audit `PLAN_CHANGE`.
4. **Bloklash:** sabab majburiy; `revokeStoreSessions(storeId)`; audit.
5. `GET /admin/stats`.

**Testlar:** E2E — OWNER `/admin/*` ga `403`; SUPER_ADMIN do'kon endpoint'lariga (`/products`) `403`; muddatli tarifni uzaytirish (qolgan kunlar yo'qolmaydi); bloklangan do'kon egasining keyingi so'rovi `403 STORE_BLOCKED`.

**Qayerdan boshlash:** `npm run create-super-admin` bilan lokal super-admin yarating; avval `GET /admin/stores` ni yozing.

**Qabul mezoni**

- [ ] Super-admin do'konlarni ko'radi, tarif beradi, bloklaydi
- [ ] Do'konlarning savdo va mijoz ma'lumoti super-admin'ga ochilmaydi
- [ ] Tarif uzaytirilganda qolgan muddat saqlanadi
- [ ] Har amal auditga yozilgan

## T-57 · Telegram bot · 24.01 (kontrakt 19.01)

**Maqsad:** xaridor Telegram'dan do'konni ochadi, xodimlar buyurtma va kunlik hisobotni Telegram'da oladi. Qoidalar — `arxitektura.md` 7.12, endpoint'lar — `api.md` 4.13.

1. **Stub (19.01):** `NotificationsService.notifyNewOrder(orderId)`, `notifyOrderStatus(orderId)` — hozircha faqat log; `TelegramService.verifyInitData(initData)`. Husanjon T-59 da chaqiradi.
2. `grammy`, long polling. `TELEGRAM_BOT_TOKEN` bo'sh bo'lsa modul ishga tushmaydi (testlar va lokal shunday ishlaydi). Staging boti va production boti **har xil** (T-42, Ilyos).
3. `/start` buyrug'i:
   - payload'siz — qisqa salom;
   - `s_<slug>` — do'kon nomi va "Do'konni ochish" tugmasi (`web_app: { url: APP_URL/s/<slug> }`); do'kon topilmasa — "Do'kon topilmadi";
   - `link_<kod>` — kod hash'i bo'yicha `TelegramLinkCode` (muddati o'tmagan, ishlatilmagan) → `User.telegramChatId` → "Ulandingiz". Kod bir marta ishlaydi.
4. `POST /api/telegram/link-code`: 8 belgili tasodifiy kod, bazada SHA-256, 10 daqiqa. `DELETE /api/telegram/link`.
5. **`verifyInitData`:** Telegram hujjatidagi algoritm (`secret = HMAC_SHA256("WebAppData", botToken)`, `hash` solishtiruvi `timingSafeEqual` bilan), `auth_date` ≤ 24 soat. Qaytaradi: `{ telegramUserId }` yoki `null`.
6. **Xabarlar:** yangi buyurtma → do'konning `telegramChatId` si bor OWNER va MANAGER'lariga (№, summa, tovarlar soni, panel havolasi); holat → xaridorga ("Buyurtmangiz №15 tasdiqlandi" va hokazo).
7. **Kunlik hisobot** (`@nestjs/schedule`, har kuni 21:00 Toshkent): har faol do'kon OWNER'iga — bugungi savdo, cheklar soni, o'rtacha chek, qarzga berilgan, kam qolgan tovarlar soni. Ma'lumot `tenantPrisma.runAs(storeId, ...)` orqali. Savdosiz kun — xabar yuborilmaydi.
8. Yuborish xatosi logga yoziladi, ilova yiqilmaydi. Logga `initData` va tokenlar yozilmaydi.

**Testlar:** unit — `verifyInitData` (to'g'ri imzo, buzilgan imzo, eski `auth_date`), bog'lash kodi (muddati o'tgan, ikkinchi marta). Bot API'ni mock qiling.

**Qayerdan boshlash:** BotFather'da o'zingizga **shaxsiy sinov boti** oching (token faqat sizning `.env`da) va `/start s_demo-market` ni ishlating. F-2 dagi `notifications/` moduli (grammy, `request_contact`) — yaxshi namuna.

**Qabul mezoni**

- [ ] `t.me/<bot>?start=s_<slug>` do'kon vitrinasini Mini App bo'lib ochadi
- [ ] Xodim Telegram'ni ulaydi va yangi buyurtma xabarini oladi
- [ ] Xaridor buyurtma holati o'zgarganda xabar oladi (Mini App'dan buyurtma bergan bo'lsa)
- [ ] Kunlik hisobot 21:00 da keladi (staging botida sinalgan)
- [ ] Soxta `initData` qabul qilinmaydi; bot token repoda yo'q

## T-70 · Xatolarni tuzatish: auth, tenant, tarif, bot · 31.01

1. QA ro'yxatidagi (Muhammad Tovboyev) sizning modullaringizga oid xatolar ustuvorlik bo'yicha: avval kritik, keyin yuqori. **Do'konlar ajratilishiga oid har qanday xato — kritik.**
2. Har tuzatish — alohida PR (`fix/T-70-...`). Avval xatoni qaytaradigan test, keyin tuzatish.
3. 28.01 dan keyin sxema o'zgarishi faqat Ilyos ruxsati bilan.

**Qabul mezoni**

- [ ] Kritik va yuqori xatolar yopilgan
- [ ] Har tuzatishga test yoki QA'ning qayta tekshiruvi bor

---

## Yetakchi sifatida

- Baza sxemasi (T-05) 28.12 dan Husanjonda. Sxemaga o'zgarish kerak bo'lsa (masalan, T-43 dagi to'lov jadvali) — avval unga yozing; `backend/prisma/` dagi PR'larni Husanjon va Ilyos ko'radi.
- Har PR'da birinchi savolingiz: "**Bu so'rov boshqa do'kon ma'lumotini qaytarishi mumkinmi?**" — ayniqsa `$queryRaw` bor joylarda.
- Har seshanba Ilyosga 3 qator: nima tayyor, nima kechikyapti, qanday xavf bor.
- Backend jamoadoshlari qotib qolsa — birinchi yordam sizdan.
