import { toSlug, slugCandidates, FALLBACK_SLUG } from './slug.js';

describe('toSlug', () => {
  it('bo\'sh joyni "-" ga aylantiradi va kichik harf qiladi', () => {
    expect(toSlug('Baraka Market')).toBe('baraka-market');
  });

  it("o' va g' harflarini lotin harfga aylantiradi", () => {
    expect(toSlug("Do'konimiz")).toBe('dokonimiz');
    expect(toSlug('G‘alla savdo')).toBe('galla-savdo');
  });

  it('raqam va belgilarni tozalaydi', () => {
    expect(toSlug('Do\'kon №1!')).toBe('dokon-1');
  });

  it('juda qisqa yoki bo\'sh nom uchun "dokon" beradi', () => {
    expect(toSlug('Ab')).toBe(FALLBACK_SLUG);
    expect(toSlug('!!!')).toBe(FALLBACK_SLUG);
  });

  it('40 belgidan oshmaydi va oxirida "-" qolmaydi', () => {
    const slug = toSlug('a'.repeat(38) + ' baraka');
    expect(slug.length).toBeLessThanOrEqual(40);
    expect(slug.endsWith('-')).toBe(false);
  });
});

describe('slugCandidates', () => {
  it('band bo\'lmaganda birinchi nomzod asosiy slug', () => {
    const gen = slugCandidates('baraka');
    expect(gen.next().value).toBe('baraka');
    expect(gen.next().value).toBe('baraka-2');
  });

  it('band so\'z (admin) uchun darhol "-2" bilan boshlaydi', () => {
    const gen = slugCandidates('admin');
    expect(gen.next().value).toBe('admin-2');
  });

  it('uzun slugga "-2" qo\'shganda 40 belgidan oshmaydi', () => {
    const long = 'a'.repeat(40);
    const gen = slugCandidates(long);
    gen.next();
    const second = gen.next().value as string;
    expect(second.length).toBeLessThanOrEqual(40);
    expect(second.endsWith('-2')).toBe(true);
  });
});
