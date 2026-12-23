/**
 * Kassa uchun soxta katalog (T-21). T-37 da GET /pos/catalog bilan almashtiriladi.
 * Shakl — api.md 4.5 dagi PosProduct; narxlar — butun so'm.
 */
import type { PosProduct, Unit } from './cart';

export interface MockCategory {
  id: number;
  name: string;
}

export const MOCK_CATEGORIES: MockCategory[] = [
  { id: 1, name: 'Non va pishiriq' },
  { id: 2, name: 'Sut mahsulotlari' },
  { id: 3, name: 'Meva-sabzavot' },
  { id: 4, name: 'Ichimliklar' },
  { id: 5, name: 'Shirinliklar' },
  { id: 6, name: 'Uy anjomlari' },
];

/** [id, nom, barcode, unit, narx, categoryId, qoldiq] */
type Row = [number, string, string | null, Unit, number, number, number];

const ROWS: Row[] = [
  [1, 'Patir non', '4780001000011', 'PIECE', 4000, 1, 40],
  [2, 'Buxanka oq', '4780001000028', 'PIECE', 3000, 1, 35],
  [3, 'Lepyoshka', '4780001000035', 'PIECE', 3500, 1, 25],
  [4, 'Bulochka sirli', '4780001000042', 'PIECE', 6000, 1, 18],
  [5, 'Kruassan', '4780001000059', 'PIECE', 9000, 1, 12],
  [6, 'Pechenye Yubileynoye', '4780001000066', 'PIECE', 14000, 1, 20],
  [7, 'Tort Napaleon', '4780001000073', 'PIECE', 85000, 1, 4],
  [8, 'Sut 3.2% 1L', '4780002000018', 'PIECE', 12500, 2, 30],
  [9, 'Kefir 2.5% 1L', '4780002000025', 'PIECE', 11000, 2, 22],
  [10, 'Qatiq 1L', '4780002000032', 'PIECE', 13000, 2, 15],
  [11, 'Tvorog 5%', '4780002000049', 'KG', 32000, 2, 12.5],
  [12, 'Smetana 20%', '4780002000056', 'PIECE', 15000, 2, 18],
  [13, 'Pishloq Rossiyskiy', '4780002000063', 'KG', 95000, 2, 8.75],
  [14, 'Sariyog\' 82%', '4780002000070', 'PIECE', 34000, 2, 14],
  [15, 'Tuxum 10 dona', '4780002000087', 'PIECE', 18000, 2, 26],
  [16, 'Olma Gold', null, 'KG', 12000, 3, 50.5],
  [17, 'Banan', null, 'KG', 24000, 3, 32.25],
  [18, 'Kartoshka', null, 'KG', 6500, 3, 120],
  [19, 'Piyoz', null, 'KG', 4500, 3, 85.5],
  [20, 'Pomidor', null, 'KG', 18000, 3, 24.75],
  [21, 'Bodring', null, 'KG', 16000, 3, 19.5],
  [22, 'Sabzi', null, 'KG', 5500, 3, 60],
  [23, 'Limon', null, 'KG', 28000, 3, 9.25],
  [24, 'Shaftoli', null, 'KG', 26000, 3, 14],
  [25, 'Uzum', null, 'KG', 32000, 3, 7.5],
  [26, 'Coca-Cola 1.5L', '4780004000015', 'PIECE', 16000, 4, 24],
  [27, 'Fanta 1.5L', '4780004000022', 'PIECE', 15000, 4, 20],
  [28, 'Suv Hayot 1.5L', '4780004000039', 'PIECE', 5000, 4, 48],
  [29, 'Fuse Tea 0.5L', '4780004000046', 'PIECE', 7000, 4, 36],
  [30, 'Qora choy 100g', '4780004000053', 'PIECE', 22000, 4, 16],
  [31, 'Lipton 25 paket', '4780004000060', 'PIECE', 38000, 4, 9],
  [32, 'Kofe 3v1 20 dona', '4780004000077', 'PIECE', 42000, 4, 11],
  [33, 'Sharbat Uzum 1L', '4780004000084', 'PIECE', 17000, 4, 13],
  [34, 'Energetik Flash 0.5L', '4780004000091', 'PIECE', 18000, 4, 15],
  [35, 'Shakar 1kg', '4780005000012', 'KG', 13500, 5, 40],
  [36, 'Asal tabiiy', null, 'KG', 120000, 5, 4.5],
  [37, 'Shokolad Alpen Gold', '4780005000029', 'PIECE', 24000, 5, 22],
  [38, 'Pechenye Oreo', '4780005000036', 'PIECE', 21000, 5, 18],
  [39, 'Konfet Korovka', '4780005000043', 'KG', 58000, 5, 6.25],
  [40, 'Muzqaymoq Plombir', '4780005000050', 'PIECE', 15000, 5, 14],
  [41, 'Vafli', '4780005000067', 'PIECE', 8000, 5, 20],
  [42, 'Marmelad', '4780005000074', 'PIECE', 12000, 5, 10],
  [43, 'Guruch Lazer 1kg', '4780005000081', 'PIECE', 24000, 5, 17],
  [44, 'Makaron 450g', '4780005000098', 'PIECE', 13000, 5, 21],
  [45, 'O\'simlik yog\'i 1L', '4780005000104', 'PIECE', 26000, 5, 19],
  [46, 'Salfetka 100 dona', '4780006000019', 'PIECE', 9000, 6, 30],
  [47, 'Kir sovun 150g', '4780006000026', 'PIECE', 11000, 6, 25],
  [48, 'Gubka 2 dona', '4780006000033', 'PIECE', 12000, 6, 12],
  [49, 'Benzin 92', null, 'LITER', 10900, 6, 500],
  [50, 'Elektr simi', null, 'METER', 4500, 6, 100.5],
];

export const MOCK_PRODUCTS: PosProduct[] = ROWS.map(
  ([id, name, barcode, unit, salePrice, categoryId, available]) => ({
    id,
    name,
    barcode,
    unit,
    salePrice,
    categoryId,
    available,
    imageUrl: null,
  }),
);

/** Qidiruv: nom yoki shtrix-kod bo'yicha (katta-kichik harf farqi yo'q). */
export function searchProducts(products: PosProduct[], query: string): PosProduct[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter(
    (p) => p.name.toLowerCase().includes(q) || (p.barcode ?? '').includes(q),
  );
}

/** Skaner kodni topadi (T-37 gacha faqat soxta katalogda). */
export function findByBarcode(products: PosProduct[], barcode: string): PosProduct | undefined {
  return products.find((p) => p.barcode === barcode.trim());
}
