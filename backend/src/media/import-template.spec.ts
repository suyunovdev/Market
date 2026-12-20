import { describe, expect, it } from 'vitest';
import { buildImportTemplate } from './import-template.js';
import { IMPORT_COLUMNS, readImportFile } from './excel-file.js';

describe('buildImportTemplate', () => {
  it('sarlavha va namuna qatorli .xlsx yasaydi', async () => {
    const buffer = await buildImportTemplate();
    expect(buffer.length).toBeGreaterThan(0);

    // Eng muhim tekshiruv: o'zimiz yasagan shablonni o'zimiz o'qiy olamiz.
    const result = await readImportFile(buffer);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].ok).toBe(true);
  });

  it('ustunlar soni excel-file kutgan bilan mos', async () => {
    const { IMPORT_HEADERS } = await import('./import-template.js');
    expect(IMPORT_HEADERS).toHaveLength(IMPORT_COLUMNS);
  });
});
