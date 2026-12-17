import { describe, expect, it } from 'vitest';
import { ROLE_MAP } from './labels';
import { DARK_SURFACE, contrast, createTone, mix } from './tone';

const all = Object.entries({ ROLE_MAP }).flatMap(([map, values]) =>
  Object.entries(values).map(([key, meta]) => [`${map}.${key}`, meta] as const),
);

describe('tone', () => {
  const dark = createTone(true);
  const light = createTone(false);

  it('kontrast formulasi WCAG bilan mos', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrast('#0F766E', '#FFFFFF')).toBeCloseTo(5.47, 1);
    expect(mix('#000', '#fff', 0.5)).toBe('#808080');
  });

  it.each(all)("%s: yorug' rejimda dizayn tokenlari o'zgarmaydi", (_, meta) => {
    expect(light.status(meta)).toEqual({
      color: meta.textColor,
      background: meta.bgColor,
      borderColor: meta.borderColor,
    });
  });

  it.each(all)("%s: qorong'i rejimda matn o'qiladi (>= 4.5:1)", (_, meta) => {
    const c = dark.status(meta);
    expect(contrast(c.color, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.text(meta.textColor), DARK_SURFACE)).toBeGreaterThanOrEqual(4.5);
  });

  // User.color rang tanlagichdan keladi: palitrada yo'q, hatto qop-qora rang ham bo'lishi mumkin

});
