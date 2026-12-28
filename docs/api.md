# Market API kontrakti (v1)

> Ishlab turgan backendda asl manba — Swagger: `/api/docs` (JSON: `/api/docs-json`).
> Bu fayl — jamoaviy kelishuv. Endpoint qo'shilsa yoki shakli o'zgarsa, shu fayl **o'sha PR'ning o'zida** yangilanadi va frontendchiga shu kuni aytiladi.

Arxitektura va biznes qoidalar: [arxitektura.md](arxitektura.md).

## 1. Umumiy qoidalar

| Nima | Qoida | Misol |
| --- | --- | --- |
| Manzil | Hamma endpoint `/api` bilan boshlanadi | `/api/products` |
| Format | JSON, maydonlar `camelCase` | `{ "salePrice": 12990 }` |
| Avtorizatsiya | `Authorization: Bearer <accessToken>` | |
| Refresh | `rt` cookie (httpOnly), faqat `/api/auth/*` ga yuboriladi | |
| Do'kon | Token egasining do'koni. `storeId` hech qachon so'rovda yuborilmaydi | |
| Filial | `branchId` query yoki body'da. CASHIER va STOREKEEPER uchun yuborilmasa — o'z filiali; boshqasi — `403 BRANCH_FORBIDDEN` | `?branchId=2` |
| ID | Butun son. Boshqa do'konning ID'si — `404` | `42` |
| Vaqt | ISO 8601, UTC | `"2027-01-10T05:00:00.000Z"` (Toshkentda 10:00) |
| Sana | `YYYY-MM-DD`, Toshkent kuni | `"2027-01-10"` |
| Pul | Butun so'm | `12990` |
| Miqdor | Son, 3 xonagacha kasr (`PIECE` — butun) | `1.25` |
| Telefon | `+998` va 9 raqam | `"+998901234567"` |
| Sahifalash | So'rov: `?page=1&pageSize=20` (`pageSize` ≤ 100). Javob: `Paginated<T>` | |
| Idempotentlik | Pul yaratadigan so'rovlarda `Idempotency-Key: <uuid>` sarlavhasi majburiy | sotuv, qaytarish, qarz to'lovi, buyurtmani topshirish |

Status kodlari: `200` OK, `201` yaratildi, `204` javobsiz muvaffaqiyat, `400` noto'g'ri ma'lumot, `401` kirilmagan, `403` ruxsat yo'q, `404` topilmadi, `409` to'qnashuv, `413` fayl katta, `415` fayl turi mos emas, `422` biznes qoida buzildi, `429` juda ko'p urinish, `500` server xatosi.

## 2. Xato formati

Har xato bir xil shaklda qaytadi (skeletdagi global exception filter):

```json
{
  "statusCode": 422,
  "code": "INSUFFICIENT_STOCK",
  "message": "Qoldiq yetarli emas: Coca-Cola 1,5 l (bor: 2, so'ralgan: 5)",
  "details": { "items": [{ "productId": 41, "name": "Coca-Cola 1,5 l", "available": 2, "requested": 5 }] },
  "path": "/api/sales",
  "timestamp": "2027-01-10T05:12:44.120Z"
}
```

- `message` — o'zbekcha, foydalanuvchiga ko'rsatsa bo'ladigan matn.
- `code` — frontend shunga qarab qaror qiladi (matnga qarab emas).
- Validatsiya xatosida: `"details": { "fields": [{ "field": "phone", "message": "Telefon raqami noto'g'ri" }] }`.

| `code` | HTTP | Qachon |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | DTO tekshiruvidan o'tmadi |
| `UNAUTHORIZED` | 401 | Token yo'q yoki muddati o'tgan |
| `INVALID_CREDENTIALS` | 401 | Telefon yoki parol noto'g'ri |
| `FORBIDDEN` | 403 | Rol yetarli emas |
| `BRANCH_FORBIDDEN` | 403 | Boshqa filial bilan ishlashga ruxsat yo'q |
| `USER_BLOCKED` | 403 | Xodim bloklangan |
| `STORE_BLOCKED` | 403 | Do'kon bloklangan |
| `PASSWORD_CHANGE_REQUIRED` | 403 | Avval parolni almashtirish kerak |
| `NOT_FOUND` | 404 | Yozuv topilmadi (yoki boshqa do'konniki) |
| `CONFLICT` | 409 | Unique maydon takrorlandi (Prisma `P2002`) |
| `PHONE_TAKEN` | 409 | Bu telefon bilan xodim yoki do'kon bor |
| `BARCODE_TAKEN` | 409 | Bu shtrix-kod do'konda boshqa tovarda bor |
| `SHIFT_ALREADY_OPEN` | 409 | Kassirda ochiq smena bor |
| `INVALID_QUANTITY` | 422 | Miqdor birlikka mos emas (dona — butun) yoki chegaradan tashqari |
| `INSUFFICIENT_STOCK` | 422 | Qoldiq yetarli emas (`details.items`) |
| `SHIFT_REQUIRED` | 422 | Bu amal uchun ochiq smena kerak |
| `PAYMENT_MISMATCH` | 422 | To'lovlar yig'indisi jami summaga teng emas |
| `DEBT_REQUIRES_CUSTOMER` | 422 | Qarzga sotish uchun mijoz tanlanmagan |
| `DEBT_LIMIT_EXCEEDED` | 422 | Mijozning qarz limiti oshadi |
| `DISCOUNT_NOT_ALLOWED` | 422 | Chegirma chegarasi oshdi yoki sabab yo'q |
| `PAYMENT_EXCEEDS_DEBT` | 422 | To'lov qarzdan katta |
| `RETURN_EXCEEDS_SOLD` | 422 | Qaytarish sotilgan miqdordan oshadi |
| `RETURN_PERIOD_EXPIRED` | 422 | Qaytarish muddati o'tgan yoki kassirning joriy smenasidagi sotuv emas |
| `DOCUMENT_NOT_DRAFT` | 422 | Hujjat o'tkazilgan yoki bekor qilingan, o'zgartirib bo'lmaydi |
| `INVENTORY_NOT_COUNTED` | 422 | Inventarizatsiyada sanalmagan qator bor |
| `INVALID_STATUS_TRANSITION` | 422 | Bunday holat o'tishi mumkin emas |
| `PLAN_LIMIT_REACHED` | 422 | Tarif limiti (`details: { resource, limit, plan }`) |
| `PLAN_FEATURE_UNAVAILABLE` | 422 | Bu imkoniyat tarifda yo'q (onlayn savdo, import) |
| `ORDERS_DISABLED` | 422 | Do'kon onlayn buyurtma qabul qilmaydi |
| `MIN_ORDER_AMOUNT` | 422 | Buyurtma eng kam summadan kichik |
| `LAST_BRANCH` | 422 | Oxirgi faol filialni o'chirib bo'lmaydi |
| `FILE_TOO_LARGE` | 413 | Rasm 3 MB dan, Excel 2 MB dan katta |
| `FILE_TYPE_NOT_ALLOWED` | 415 | Rasm JPEG/PNG/WEBP emas yoki fayl `.xlsx` emas |
| `TOO_MANY_REQUESTS` | 429 | Login, ro'yxatdan o'tish yoki ochiq buyurtma limiti |
| `INTERNAL_ERROR` | 500 | Kutilmagan xato (tafsiloti faqat server logida) |

## 3. Asosiy tiplar

```ts
type Role = 'SUPER_ADMIN' | 'OWNER' | 'MANAGER' | 'CASHIER' | 'STOREKEEPER';
type PlanCode = 'FREE' | 'STANDARD' | 'BUSINESS';
type Unit = 'PIECE' | 'KG' | 'LITER' | 'METER';
type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER';
type RefundMethod = PaymentMethod | 'DEBT';
type DocStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';
type MovementType = 'RECEIPT' | 'SALE' | 'RETURN' | 'WRITE_OFF' | 'ADJUSTMENT' | 'TRANSFER_OUT' | 'TRANSFER_IN';
type OrderStatus = 'NEW' | 'CONFIRMED' | 'READY' | 'COMPLETED' | 'CANCELLED';

interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number }

interface StoreShort { id: number; name: string; slug: string; plan: PlanCode; effectivePlan: PlanCode; planExpiresAt: string | null; status: 'ACTIVE' | 'BLOCKED' }
interface Me {
  id: number; fullName: string; phone: string; role: Role; branchId: number | null;
  mustChangePassword: boolean; telegramLinked: boolean; store: StoreShort | null;   // SUPER_ADMIN'da null
}

interface User {
  id: number; fullName: string; phone: string; role: Role; branch: BranchShort | null;
  isActive: boolean; mustChangePassword: boolean; lastLoginAt: string | null; createdAt: string;
}
interface UserShort { id: number; fullName: string }
interface Branch { id: number; name: string; address: string | null; phone: string | null; isActive: boolean }
interface BranchShort { id: number; name: string }

interface StoreSettings {
  id: number; name: string; slug: string; phone: string | null; address: string | null;
  allowNegativeStock: boolean; cashierMaxDiscountPercent: number;
  receiptWidth: 58 | 80; receiptFooter: string | null;
  onlineOrdersEnabled: boolean; onlineBranchId: number | null;
  deliveryEnabled: boolean; deliveryFee: number; minOrderAmount: number;
  vitrinaUrl: string;                       // APP_URL/s/<slug>
  telegramUrl: string | null;               // t.me/<bot>?start=s_<slug>
}

interface PlanInfo {
  code: PlanCode; name: string; monthlyPrice: number;
  limits: { branches: number; users: number; products: number };
  features: { onlineOrders: boolean; import: boolean };
}
interface StorePlan {
  plan: PlanCode; effectivePlan: PlanCode; planExpiresAt: string | null; isTrial: boolean;
  limits: PlanInfo['limits']; features: PlanInfo['features'];
  usage: { branches: number; users: number; products: number };
}

interface Category { id: number; name: string; sortOrder: number; isActive: boolean; productCount: number }
interface Product {
  id: number; name: string; category: { id: number; name: string } | null;
  barcode: string | null; sku: string | null; unit: Unit; salePrice: number;
  costPrice: number | null;                 // CASHIER uchun null
  minStock: number | null; showOnline: boolean; description: string | null;
  imageUrl: string | null; isActive: boolean;
  stock: { quantity: number; reserved: number; available: number } | null;   // branchId berilsa
  createdAt: string; updatedAt: string;
}
interface PosProduct { id: number; name: string; barcode: string | null; unit: Unit; salePrice: number; categoryId: number | null; available: number; imageUrl: string | null }

interface StockRow { product: { id: number; name: string; barcode: string | null; unit: Unit }; branch: BranchShort; quantity: number; reserved: number; available: number; minStock: number | null; isLow: boolean; costPrice: number | null; value: number | null }
interface StockMovementRow { id: number; type: MovementType; product: { id: number; name: string; unit: Unit }; branch: BranchShort; quantity: number; balanceAfter: number; unitCost: number | null; refType: string; refId: number; refNumber: number | null; user: UserShort; createdAt: string }

interface Supplier { id: number; name: string; phone: string | null; note: string | null; isActive: boolean; debt: number }
interface StockReceipt {
  id: number; number: number; branch: BranchShort; supplier: { id: number; name: string } | null;
  status: DocStatus; total: number; note: string | null;
  items: { id: number; productId: number; productName: string; unit: Unit; quantity: number; unitCost: number; amount: number }[];
  createdBy: UserShort; createdAt: string; postedAt: string | null; postedBy: UserShort | null;
}
interface WriteOff { id: number; number: number; branch: BranchShort; reason: string; items: { productId: number; productName: string; unit: Unit; quantity: number; unitCost: number | null }[]; createdBy: UserShort; createdAt: string }
interface Inventory {
  id: number; number: number; branch: BranchShort; category: { id: number; name: string } | null; status: DocStatus; note: string | null;
  items: { productId: number; productName: string; unit: Unit; currentQty: number; countedQty: number | null; expectedQty: number | null; difference: number | null }[];
  countedCount: number; totalCount: number; createdBy: UserShort; createdAt: string; postedAt: string | null;
}
interface StockTransfer { id: number; number: number; fromBranch: BranchShort; toBranch: BranchShort; note: string | null; items: { productId: number; productName: string; unit: Unit; quantity: number }[]; createdBy: UserShort; createdAt: string }

interface Shift {
  id: number; branch: BranchShort; cashier: UserShort; status: 'OPEN' | 'CLOSED';
  openedAt: string; openingCash: number; closedAt: string | null;
  expectedCash: number | null; closingCash: number | null; difference: number | null; note: string | null;
}
interface ShiftReport {
  shift: Shift;
  sales: { count: number; total: number; cash: number; card: number; transfer: number; debt: number; discounts: number };
  returns: { count: number; cash: number; card: number; transfer: number; debt: number };
  customerPayments: { cash: number; card: number; transfer: number };
  expensesCash: number; supplierPaymentsCash: number; expectedCash: number;
}

interface Customer { id: number; fullName: string; phone: string; note: string | null; debtLimit: number | null; debt: number; isActive: boolean; createdAt: string }
interface CustomerShort { id: number; fullName: string; phone: string; debt: number; debtLimit: number | null }
interface LedgerEntry { date: string; type: 'SALE' | 'RETURN' | 'PAYMENT'; refId: number; refNumber: number | null; amount: number; balanceAfter: number; note: string | null }   // amount: + qarz oshdi, − kamaydi

interface SaleItem { id: number; productId: number; productName: string; unit: Unit; quantity: number; unitPrice: number; amount: number; returnedQty: number }
interface Sale {
  id: number; number: number; source: 'POS' | 'ONLINE'; orderId: number | null;
  branch: BranchShort; shiftId: number; cashier: UserShort; customer: CustomerShort | null;
  items: SaleItem[]; subtotal: number; discountAmount: number; discountReason: string | null; deliveryFee: number; total: number;
  cashAmount: number; cardAmount: number; transferAmount: number; debtAmount: number; cashReceived: number | null;
  returnedAmount: number; createdAt: string;
}
interface SaleShort { id: number; number: number; source: 'POS' | 'ONLINE'; cashier: UserShort; customer: CustomerShort | null; itemsCount: number; total: number; returnedAmount: number; createdAt: string }
interface SaleReturn { id: number; number: number; saleId: number; saleNumber: number; refundMethod: RefundMethod; amount: number; reason: string; items: { saleItemId: number; productName: string; quantity: number; amount: number }[]; cashier: UserShort; createdAt: string }

interface Receipt {
  storeName: string; storePhone: string | null; storeAddress: string | null; branchName: string;
  receiptNo: string; createdAt: string; cashier: string; customer: string | null;
  lines: { name: string; unit: Unit; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number; discountAmount: number; deliveryFee: number; total: number;
  payments: { method: PaymentMethod | 'DEBT'; amount: number }[]; cashReceived: number | null; change: number | null;
  customerDebtAfter: number | null;           // qarzga sotilgan bo'lsa — mijozning umumiy qarzi
  footer: string | null; width: 58 | 80;
}

interface ExpenseCategory { id: number; name: string; isActive: boolean }
interface Expense { id: number; branch: BranchShort; category: ExpenseCategory; amount: number; method: PaymentMethod; shiftId: number | null; spentAt: string; note: string | null; createdBy: UserShort; cancelledAt: string | null; cancelReason: string | null; createdAt: string }
interface SupplierPayment { id: number; supplierId: number; branch: BranchShort; amount: number; method: PaymentMethod; shiftId: number | null; note: string | null; createdBy: UserShort; createdAt: string }
interface CustomerPayment { id: number; customerId: number; branch: BranchShort; amount: number; method: PaymentMethod; shiftId: number | null; note: string | null; cashier: UserShort; createdAt: string; debtAfter: number }

interface Order {
  id: number; number: number; status: OrderStatus; source: 'WEB' | 'TELEGRAM'; branch: BranchShort;
  customerName: string; customerPhone: string; customerId: number | null;
  deliveryType: 'PICKUP' | 'DELIVERY'; address: string | null; note: string | null;
  items: { productId: number; productName: string; unit: Unit; quantity: number; unitPrice: number; amount: number; available: number }[];
  subtotal: number; deliveryFee: number; total: number; cancelReason: string | null; saleId: number | null;
  createdAt: string; confirmedAt: string | null; readyAt: string | null; completedAt: string | null; cancelledAt: string | null;
  handledBy: UserShort | null;
}

interface PublicStore { name: string; slug: string; phone: string | null; address: string | null; acceptsOrders: boolean; deliveryEnabled: boolean; deliveryFee: number; minOrderAmount: number }
interface PublicProduct { id: number; name: string; unit: Unit; price: number; description: string | null; imageUrl: string | null; categoryId: number | null; inStock: boolean }
interface PublicOrder { number: number; status: OrderStatus; storeName: string; storePhone: string | null; deliveryType: 'PICKUP' | 'DELIVERY'; items: { name: string; quantity: number; unit: Unit; amount: number }[]; total: number; createdAt: string; cancelReason: string | null }

interface AdminStore {
  id: number; name: string; slug: string; status: 'ACTIVE' | 'BLOCKED'; blockedReason: string | null;
  plan: PlanCode; effectivePlan: PlanCode; planExpiresAt: string | null;
  owner: { fullName: string; phone: string };
  usage: { branches: number; users: number; products: number };
  salesLast30d: number;                     // faqat soni, summasi emas
  lastSaleAt: string | null; createdAt: string;
}
interface SubscriptionPayment { id: number; plan: PlanCode; months: number; amount: number; note: string | null; createdBy: UserShort; createdAt: string }
```

## 4. Endpoint'lar

"Rollar" ustunida: **Hamma** — kirgan har qanday xodim (SUPER_ADMIN'dan tashqari); **Public** — tokensiz. Qisqartmalar: O — OWNER, M — MANAGER, C — CASHIER, S — STOREKEEPER.

### 4.1 Auth — Jahongir (T-11), Muhammadali (T-12)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public (soatiga 3) | `{ storeName, fullName, phone, password }` → `201 { accessToken, user: Me }` + `rt` cookie (arxitektura.md, 7.1) |
| POST | `/api/auth/login` | Public (daqiqasiga 5) | `{ phone, password }` → `{ accessToken, user: Me }` + `rt` cookie |
| POST | `/api/auth/refresh` | Public (cookie) | → `{ accessToken }`, cookie yangilanadi |
| POST | `/api/auth/logout` | Hamma | → `204`, joriy refresh bekor, cookie o'chadi |
| GET | `/api/auth/me` | Hamma + SUPER_ADMIN | → `Me` |
| POST | `/api/auth/change-password` | Hamma + SUPER_ADMIN | `{ currentPassword, newPassword }` → `204`; boshqa sessiyalar yopiladi |

### 4.2 Tariflar — Behruzbek (T-26)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/plans` | Public | → `PlanInfo[]` (landing va tarif sahifasi uchun) |
| GET | `/api/store/plan` | O, M | → `StorePlan` |

### 4.3 Xodimlar — Jahongir (T-16)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/users?search=&role=&branchId=&isActive=&page=&pageSize=` | O, M | → `Paginated<User>` |
| POST | `/api/users` | O, M | `{ fullName, phone, password, role, branchId? }` → `201 User`. `mustChangePassword = true`. M faqat C va S yaratadi. `role: OWNER` yoki `SUPER_ADMIN` — `403`. C va S uchun `branchId` majburiy. Tarif limiti |
| GET | `/api/users/:id` | O, M | → `User` |
| PATCH | `/api/users/:id` | O, M | `{ fullName?, role?, branchId? }` → `User`. OWNER'ni o'zgartirib bo'lmaydi |
| POST | `/api/users/:id/block` | O, M | → `User`; hamma sessiyalari yopiladi. O'zini va OWNER'ni bloklab bo'lmaydi |
| POST | `/api/users/:id/unblock` | O, M | → `User`. Tarif limiti tekshiriladi |
| POST | `/api/users/:id/reset-password` | O, M | `{ newPassword }` → `204`; `mustChangePassword = true`, sessiyalar yopiladi |

### 4.4 Filiallar va do'kon sozlamalari — Jahongir (T-17)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/branches?includeInactive=` | Hamma | → `Branch[]`. C va S — faqat o'z filiali |
| POST | `/api/branches` | O | `{ name, address?, phone? }` → `201 Branch`. Tarif limiti |
| PATCH | `/api/branches/:id` | O | `{ name?, address?, phone?, isActive? }` → `Branch`. Oxirgi faol filial — `422 LAST_BRANCH`; onlayn filial bo'lsa avval boshqasini tanlash kerak |
| GET | `/api/store` | Hamma | → `StoreSettings` |
| PATCH | `/api/store` | O | `{ name?, slug?, phone?, address?, allowNegativeStock?, cashierMaxDiscountPercent?, receiptWidth?, receiptFooter?, onlineOrdersEnabled?, onlineBranchId?, deliveryEnabled?, deliveryFee?, minOrderAmount? }` → `StoreSettings`. `onlineOrdersEnabled: true` — tarif tekshiriladi va `onlineBranchId` majburiy |
| GET | `/api/store/slug-available?slug=` | O | → `{ available: boolean }` |

### 4.5 Katalog — Husanjon (T-14, T-44)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/categories?includeInactive=` | Hamma | → `Category[]`, `sortOrder` bo'yicha |
| POST | `/api/categories` | O, M, S | `{ name, sortOrder? }` → `201 Category` |
| PATCH | `/api/categories/:id` | O, M, S | `{ name?, sortOrder?, isActive? }` → `Category` |
| GET | `/api/products?search=&categoryId=&isActive=&branchId=&lowStock=&showOnline=&page=&pageSize=` | Hamma | → `Paginated<Product>`. `search` — nom, shtrix-kod yoki artikul. `branchId` berilsa — `stock` to'ldiriladi |
| GET | `/api/products/by-barcode/:barcode?branchId=` | Hamma | → `Product` (stock bilan) yoki `404` |
| POST | `/api/products` | O, M, S | `{ name, unit, salePrice, categoryId?, barcode?, sku?, minStock?, showOnline?, description? }` → `201 Product`. Tarif limiti |
| GET | `/api/products/:id?branchId=` | Hamma | → `Product` |
| PATCH | `/api/products/:id` | O, M, S | Yuqoridagi maydonlar + `isActive?` → `Product`. Narx o'zgarsa — audit |
| POST | `/api/products/:id/generate-barcode` | O, M, S | → `Product` (ichki EAN-13, arxitektura.md 7.3). Shtrix-kodi bor bo'lsa — `409` |
| POST | `/api/products/:id/image` | O, M, S | `multipart/form-data`: `file` → `Product` (T-44) |
| DELETE | `/api/products/:id/image` | O, M, S | → `Product` (T-44) |
| GET | `/api/products/import/template` | O, M | `.xlsx` namunaviy fayl (T-44) |
| POST | `/api/products/import?dryRun=` | O, M | `multipart`: `file` → `{ created, updated, skipped, errors: { row, message }[] }`. `dryRun=true` — hech narsa yozilmaydi. Tarif: `import` (T-44) |
| GET | `/api/pos/catalog?branchId=` | O, M, C | → `PosProduct[]` — kassa uchun hamma faol tovar bitta ro'yxatda (sahifasiz). Kassa 60 soniyada yangilaydi (T-27) |

### 4.6 Ombor — Husanjon (T-27, T-32, T-45)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/stock?branchId=&search=&categoryId=&lowStock=&page=&pageSize=` | Hamma | → `Paginated<StockRow>` (+ `totals: { value }` — faqat O). `costPrice`, `value` — C uchun `null` |
| GET | `/api/stock/movements?branchId=&productId=&type=&from=&to=&page=&pageSize=` | O, M, S | → `Paginated<StockMovementRow>`, yangisi birinchi |
| GET | `/api/receipts?branchId=&supplierId=&status=&from=&to=&page=&pageSize=` | O, M, S | → `Paginated<StockReceipt>` (`items` bo'sh massiv) |
| POST | `/api/receipts` | O, M, S | `{ branchId, supplierId?, note?, items: [{ productId, quantity, unitCost }] }` → `201 StockReceipt` (`DRAFT`) |
| GET | `/api/receipts/:id` | O, M, S | → `StockReceipt` |
| PUT | `/api/receipts/:id` | O, M, S | Yaratishdagi shakl, qatorlar to'liq almashtiriladi. Faqat `DRAFT` (`422 DOCUMENT_NOT_DRAFT`) |
| POST | `/api/receipts/:id/post` | O, M, S | → `StockReceipt` (`POSTED`): qoldiq va tannarx (arxitektura.md 7.4) |
| POST | `/api/receipts/:id/cancel` | O, M, S | → `StockReceipt` (`CANCELLED`). Faqat `DRAFT` |
| GET | `/api/write-offs?branchId=&from=&to=&page=&pageSize=` | O, M, S | → `Paginated<WriteOff>` (T-32) |
| POST | `/api/write-offs` | O, M, S | `{ branchId, reason, items: [{ productId, quantity }] }` → `201 WriteOff` (T-32) |
| GET | `/api/inventories?branchId=&status=&page=&pageSize=` | O, M, S | → `Paginated<Inventory>` (`items` bo'sh) (T-32) |
| POST | `/api/inventories` | O, M, S | `{ branchId, categoryId?, note? }` → `201 Inventory` (`DRAFT`, qatorlar bilan) (T-32) |
| GET | `/api/inventories/:id` | O, M, S | → `Inventory` (`currentQty` — hozirgi qoldiq) (T-32) |
| PATCH | `/api/inventories/:id/items` | O, M, S | `{ items: [{ productId, countedQty }] }` → `Inventory`. Faqat `DRAFT`. Qisman saqlash mumkin (T-32) |
| POST | `/api/inventories/:id/complete` | O, M | → `Inventory` (`POSTED`, farqlar bilan) (T-32) |
| POST | `/api/inventories/:id/cancel` | O, M | → `Inventory` (`CANCELLED`) (T-32) |
| GET | `/api/transfers?branchId=&from=&to=&page=&pageSize=` | O, M, S | → `Paginated<StockTransfer>` (T-45) |
| POST | `/api/transfers` | O, M, S | `{ fromBranchId, toBranchId, note?, items: [{ productId, quantity }] }` → `201 StockTransfer` (T-45). S — faqat o'z filialidan |

### 4.7 Smena va kassa — Muhammadali (T-15, T-33, T-34, T-46, T-60)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/shifts/current?branchId=` | O, M, C | → `Shift` yoki `null` (o'z ochiq smenasi) |
| POST | `/api/shifts/open` | O, M, C | `{ branchId, openingCash }` → `201 Shift`. Ochiq smena bor — `409 SHIFT_ALREADY_OPEN` |
| POST | `/api/shifts/:id/close` | O, M, C | `{ closingCash, note? }` → `Shift` (`expectedCash`, `difference` bilan). C — faqat o'zinikini; O, M — har qanday ochiq smenani (audit) |
| GET | `/api/shifts?branchId=&cashierId=&status=&from=&to=&page=&pageSize=` | O, M; C — faqat o'ziniki | → `Paginated<Shift>` |
| GET | `/api/shifts/:id/report` | O, M; C — o'ziniki | → `ShiftReport` (T-60) |
| POST | `/api/sales` | O, M, C | `Idempotency-Key` majburiy. `{ branchId, customerId?, items: [{ productId, quantity }], discountAmount?, discountReason?, payments: { cash, card, transfer, debt }, cashReceived? }` → `201 Sale` (takror kalit — `200` va avvalgi sotuv) (T-33) |
| GET | `/api/sales?branchId=&shiftId=&cashierId=&customerId=&source=&number=&from=&to=&page=&pageSize=` | O, M; C — o'z smenalari | → `Paginated<SaleShort>` + `totals: { count, total }`, yangisi birinchi (T-34) |
| GET | `/api/sales/:id` | O, M; C — o'z smenalari | → `Sale` (T-34) |
| GET | `/api/sales/:id/receipt` | O, M, C | → `Receipt` (T-34) |
| POST | `/api/sales/:id/returns` | O, M, C | `Idempotency-Key` majburiy. `{ items: [{ saleItemId, quantity }], refundMethod, reason }` → `201 SaleReturn` (T-46) |
| GET | `/api/sales/:id/returns` | O, M, C | → `SaleReturn[]` (T-46) |
| GET | `/api/returns?branchId=&from=&to=&page=&pageSize=` | O, M | → `Paginated<SaleReturn>` (T-46) |
| GET | `/api/returns/:id/receipt` | O, M, C | → `Receipt` (qaytarish cheki, summalar manfiy) (T-46) |

### 4.8 Mijozlar va qarz — Jahongir (T-28, T-35)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/customers?search=&hasDebt=&page=&pageSize=` | O, M, C | → `Paginated<Customer>` + `totals: { debt }`. `search` — ism yoki telefon |
| POST | `/api/customers` | O, M, C | `{ fullName, phone, note?, debtLimit? }` → `201 Customer`. C `debtLimit` bera olmaydi |
| GET | `/api/customers/:id` | O, M, C | → `Customer` |
| PATCH | `/api/customers/:id` | O, M, C | `{ fullName?, phone?, note?, debtLimit?, isActive? }` → `Customer`. `debtLimit` — faqat O, M |
| GET | `/api/customers/:id/ledger?from=&to=` | O, M, C | → `LedgerEntry[]` (arxitektura.md 7.8) (T-35) |
| POST | `/api/customers/:id/payments` | O, M, C | `Idempotency-Key` majburiy. `{ branchId, amount, method, note? }` → `201 CustomerPayment` (T-35) |
| GET | `/api/customers/:id/payments` | O, M, C | → `CustomerPayment[]` (T-35) |

### 4.9 Yetkazib beruvchilar — Jahongir (T-28, T-35)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/suppliers?search=&hasDebt=&includeInactive=&page=&pageSize=` | O, M, S | → `Paginated<Supplier>` + `totals: { debt }` |
| POST | `/api/suppliers` | O, M, S | `{ name, phone?, note? }` → `201 Supplier` |
| GET | `/api/suppliers/:id` | O, M, S | → `Supplier` |
| PATCH | `/api/suppliers/:id` | O, M, S | `{ name?, phone?, note?, isActive? }` → `Supplier` |
| GET | `/api/suppliers/:id/ledger?from=&to=` | O, M, S | → `LedgerEntry[]` (kirim +, to'lov −) (T-35) |
| POST | `/api/suppliers/:id/payments` | O, M | `{ branchId, amount, method, fromShift?, note? }` → `201 SupplierPayment` (T-35) |

### 4.10 Xarajatlar — Jahongir (T-47)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/expense-categories` | O, M, C | → `ExpenseCategory[]` |
| POST | `/api/expense-categories` | O, M | `{ name }` → `201 ExpenseCategory` |
| PATCH | `/api/expense-categories/:id` | O, M | `{ name?, isActive? }` → `ExpenseCategory` |
| GET | `/api/expenses?branchId=&categoryId=&from=&to=&includeCancelled=&page=&pageSize=` | O, M | → `Paginated<Expense>` + `totals: { amount, byCategory: { categoryId, name, amount }[] }` |
| POST | `/api/expenses` | O, M, C | `{ branchId, categoryId, amount, method, spentAt?, fromShift?, note? }` → `201 Expense`. C — faqat `CASH` + `fromShift: true` |
| POST | `/api/expenses/:id/cancel` | O | `{ reason }` → `Expense` |

### 4.11 Hisobotlar va dashboard — Jahongir (T-48, T-61)

`from` va `to` — sanalar (`YYYY-MM-DD`, Toshkent kuni, ikkalasi ham kiradi), davr ≤ 366 kun. `branchId` bo'lmasa — hamma filiallar. `format=xlsx` — JSON o'rniga Excel fayl. Hamma summalar sof: qaytarishlar ayirilgan.

| Metod | Yo'l | Rollar | Javob |
| --- | --- | --- | --- |
| GET | `/api/reports/summary?date=&branchId=` | O, M | `{ date, salesCount, revenue, avgCheck, discounts, byMethod: { cash, card, transfer, debt }, returns, net, customerPayments, expenses, grossProfit }` (`grossProfit` — faqat O, M uchun `null`) |
| GET | `/api/reports/sales-daily?from=&to=&branchId=&format=` | O, M | `{ date, salesCount, revenue, returns, net, cash, card, transfer, debt }[]` — davrdagi har kun, savdosiz kunlar ham (nollar bilan) |
| GET | `/api/reports/top-products?from=&to=&branchId=&limit=&sort=revenue\|quantity&format=` | O, M | `{ product: { id, name, unit }, quantity, revenue, profit }[]` (`profit` — faqat O) |
| GET | `/api/reports/profit?from=&to=&branchId=` | O | `{ revenue, costOfGoods, grossProfit, expenses, netProfit, byDay: { date, revenue, costOfGoods, grossProfit }[] }` |
| GET | `/api/reports/low-stock?branchId=&format=` | O, M | `{ product, branch, quantity, minStock }[]` — `quantity ≤ minStock` |
| GET | `/api/reports/stock-value?branchId=` | O | `{ totalCost, totalRetail, byCategory: { category, cost, retail }[] }` |
| GET | `/api/reports/debtors?format=` | O, M | `{ customer: CustomerShort, debt, lastDebtAt, lastPaymentAt }[]`, qarzi kattasi birinchi |
| GET | `/api/dashboard?branchId=` | O, M | `{ today: summary, last7Days: { date, revenue, salesCount }[], topProducts7d: (5 ta), lowStockCount, customersDebt, suppliersDebt, pendingOrders, openShifts: { cashier, branch, openedAt }[] }` (T-61) |

Excel fayl nomlari: `savdo_{from}_{to}.xlsx`, `top-tovarlar_{from}_{to}.xlsx`, `kam-qolgan_{sana}.xlsx`, `qarzdorlar_{sana}.xlsx`.

### 4.12 Onlayn buyurtmalar — Husanjon (T-58, T-59)

**Ochiq (vitrina, tokensiz) — T-58, buyurtma yaratish — T-59:**

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/public/stores/:slug` | Public | → `PublicStore`. Do'kon bloklangan yoki yo'q — `404` |
| GET | `/api/public/stores/:slug/categories` | Public | → `{ id, name }[]` (vitrinadagi tovari bor toifalar) |
| GET | `/api/public/stores/:slug/products?categoryId=&search=&page=&pageSize=` | Public | → `Paginated<PublicProduct>`. Faqat faol va `showOnline` |
| GET | `/api/public/images/:key` | Public | Tovar rasmi, `Cache-Control: public, max-age=86400` (T-44) |
| POST | `/api/public/stores/:slug/orders` | Public (10 daqiqada 5) | `{ customerName, phone, deliveryType, address?, note?, items: [{ productId, quantity }], telegramInitData? }` → `201 { number, publicToken, status, total }` |
| GET | `/api/public/orders/:publicToken` | Public | → `PublicOrder` |

**Panel (T-59):**

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/orders?status=&branchId=&from=&to=&search=&page=&pageSize=` | O, M, C | → `Paginated<Order>`, yangisi birinchi |
| GET | `/api/orders/pending-count?branchId=` | O, M, C | → `{ new: number, confirmed: number, ready: number }` (menyu belgisi uchun, 30 soniyada) |
| GET | `/api/orders/:id` | O, M, C | → `Order` (har qatorda hozirgi `available`) |
| POST | `/api/orders/:id/status` | O, M, C | `{ status: 'CONFIRMED' \| 'READY' \| 'CANCELLED', reason? }` → `Order` (arxitektura.md 7.11) |
| POST | `/api/orders/:id/complete` | O, M, C | `Idempotency-Key` majburiy. `{ payments: { cash, card, transfer }, cashReceived? }` → `{ order: Order, saleId }`. Ochiq smena kerak |

### 4.13 Telegram — Behruzbek (T-57)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| POST | `/api/telegram/link-code` | O, M | → `{ deepLink, expiresAt }` (`t.me/<bot>?start=link_<kod>`, 10 daqiqa) |
| DELETE | `/api/telegram/link` | O, M | → `204` (`telegramChatId = null`) |

Bot o'zi tashqi API ochmaydi: Telegram'dan long polling bilan o'qiydi, kunlik hisobotni cron yuboradi.

### 4.14 Super-admin — Behruzbek (T-43)

| Metod | Yo'l | Rollar | Tavsif |
| --- | --- | --- | --- |
| GET | `/api/admin/stats` | SUPER_ADMIN | → `{ storesTotal, activeLast7d, newLast30d, byPlan: { FREE, STANDARD, BUSINESS }, trialing, blocked, paymentsLast30d }` |
| GET | `/api/admin/stores?search=&plan=&status=&page=&pageSize=` | SUPER_ADMIN | → `Paginated<AdminStore>`. `search` — nom, slug yoki ega telefoni |
| GET | `/api/admin/stores/:id` | SUPER_ADMIN | → `AdminStore` + `payments: SubscriptionPayment[]` |
| POST | `/api/admin/stores/:id/plan` | SUPER_ADMIN | `{ plan, months, amount, note? }` → `AdminStore` (arxitektura.md 7.2) |
| POST | `/api/admin/stores/:id/block` | SUPER_ADMIN | `{ reason }` → `AdminStore`; do'konning hamma sessiyalari yopiladi |
| POST | `/api/admin/stores/:id/unblock` | SUPER_ADMIN | → `AdminStore` |

### 4.15 Xizmat endpoint'lari

| Metod | Yo'l | Rollar | Tavsif | Egasi |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Public | `{ status: "ok", db: "ok", version: "<git sha>" }` | Ilyos (T-01) |

## 5. Frontend uchun tiplarni generatsiya qilish

Backend lokalda ishlab turganda:

```bash
cd frontend
npm run gen:api
# package.json: "gen:api": "openapi-typescript http://localhost:3000/api/docs-json -o src/api/schema.d.ts"
```

Ishlatish:

```ts
import type { components } from './schema';
type Product = components['schemas']['ProductDto'];
```

`schema.d.ts` qo'lda tahrirlanmaydi va repoga commit qilinadi. Backend DTO o'zgarganda frontendchi qayta generatsiya qiladi.
Tiplar to'g'ri chiqishi uchun backend DTO'lari Swagger'da to'liq ko'rinishi kerak (`nest-cli.json` → `"plugins": ["@nestjs/swagger"]` yoki `@ApiProperty()`).

## 6. Kontraktni o'zgartirish tartibi

1. Backendchi task boshida (kontrakt sanasida) controller + DTO + Swagger'ni soxta javob bilan kichik PR qiladi. Shu PR'da shu fayl ham yangilanadi.
2. Frontendchi PR'ni ko'rib, shakl o'ziga qulayligini tasdiqlaydi.
3. Merge'dan keyin frontend `gen:api` qiladi va ishni boshlaydi; backend logikani yozadi.
4. Keyin shakl o'zgarsa — backendchi shu kuni frontendchiga yozadi va bu faylni yangilaydi. Maydonni o'chirish yoki nomini o'zgartirish — faqat kelishib.
