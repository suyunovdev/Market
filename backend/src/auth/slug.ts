/** Do'kon slug'i (arxitektura.md, 7.1): 3-40 belgi, faqat a-z, 0-9 va '-'. */
export const MIN_SLUG_LENGTH = 3;
export const MAX_SLUG_LENGTH = 40;
export const FALLBACK_SLUG = 'dokon';

/** Yo'l nomi sifatida band so'zlar — do'kon slug'i bo'la olmaydi. */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'app',
  'auth',
  'dashboard',
  'health',
  'login',
  'logout',
  'public',
  'register',
  's',
  'static',
  'store',
  'stores',
  'www',
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug);
}

/**
 * Do'kon nomidan slug yaratadi:
 * "Baraka Market" -> "baraka-market", "Do'kon №1" -> "dokon-1", "G'alla" -> "galla".
 * Natija bo'sh yoki 3 belgidan qisqa bo'lsa — "dokon".
 */
export function toSlug(name: string): string {
  const latin = name
    .toLowerCase()
    .replace(/o[\u2018\u2019'`\u02bb\u02bc]/g, 'o')
    .replace(/g[\u2018\u2019'`\u02bb\u02bc]/g, 'g')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');

  return latin.length < MIN_SLUG_LENGTH ? FALLBACK_SLUG : latin;
}

/**
 * Band bo'lganda ketma-ket nomzodlar beradi:
 * "baraka-market", "baraka-market-2", "baraka-market-3"...
 * Band so'zlar (masalan, "admin") uchun darhol "-2" dan boshlanadi.
 */
export function* slugCandidates(base: string): Generator<string> {
  const normalized = toSlug(base);
  const start = isReservedSlug(normalized) ? 2 : 1;
  for (let n = start; n < 1000; n++) {
    const suffix = n === 1 ? '' : `-${n}`;
    const room = MAX_SLUG_LENGTH - suffix.length;
    yield `${normalized.slice(0, room).replace(/-+$/g, '')}${suffix}`;
  }
}
