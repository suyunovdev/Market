import { describe, expect, it } from 'vitest';
import { processScannerKey, type ScannerBufferState } from './useBarcodeScanner';

function feed(keys: string[], stepMs: number): string | null {
  let state: ScannerBufferState = { buffer: '', lastTime: 0 };
  let scanned: string | null = null;
  let now = 1000;
  for (const key of keys) {
    const res = processScannerKey(state, key, now);
    state = res.nextState;
    if (res.barcode) scanned = res.barcode;
    now += stepMs;
  }
  return scanned;
}

describe('shtrix-kod skaneri (T-37)', () => {
  it('50 ms dan tez kelib Enter bilan tugagan kodni skaner sifatida taniydi', () => {
    const keys = [...'4780001000011', 'Enter'];
    expect(feed(keys, 15)).toBe('4780001000011');
  });

  it('odam sekin yozgan matnni skaner kodi deb olmaydi', () => {
    const keys = [...'4780001000011', 'Enter'];
    expect(feed(keys, 120)).toBeNull();
  });

  it('juda qisqa kodni e\'tiborsiz qoldiradi', () => {
    expect(feed(['1', '2', 'Enter'], 10)).toBeNull();
  });
});
