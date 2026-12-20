import { describe, expect, it } from 'vitest';
import { buildImportTemplate, SAMPLE_ROWS } from './import-template.js';
import { IMPORT_COLUMNS, readImportFile } from './excel-file.js';

describe('buildImportTemplate', () => {
  it('sarlavha va namuna qatorli .xlsx yasaydi', async () => {
    const buffer = await buildImportTemplate();
    expect(buffer.length).toBeGreaterThan(0);

    // Eng muhim tekshiruv: o'zimiz yasagan shablonni o'zimiz o'qiy olamiz.
    const result = await readImportFile(buffer);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // TZ: shablonda 2 ta misol qator bo'ladi va ikkisi ham to'g'ri o'qilishi kerak.
    expect(result.rows).toHaveLength(SAMPLE_ROWS.length);
    for (const row of result.rows) expect(row.ok).toBe(true);
  });

  it('ustunlar soni excel-file kutgan bilan mos', async () => {
    const { IMPORT_HEADERS } = await import('./import-template.js');
    expect(IMPORT_HEADERS).toHaveLength(IMPORT_COLUMNS);
  });
});
