/**
 * USB shtrix-kod skanerini ushlash hook'i (T-37).
 * Skaner oddiy klaviaturadek ishlaydi: belgilar `maxGapMs` (50 ms) dan tez kelib,
 * `Enter` bilan tugasa — bu skaner kodi deb qabul qilinadi.
 */
import { useEffect, useRef } from 'react';

export interface ScannerBufferState {
  buffer: string;
  lastTime: number;
}

export interface ScannerConfig {
  /** Belgilar orasidagi maksimal oraliq (ms). Standart: 50 ms. */
  maxGapMs?: number;
  /** Shtrix-kod uchun minimal uzunlik. Standart: 4. */
  minLength?: number;
}

/** Skaner hodisasini qayta ishlaydigan sof funksiya (vitest'da oson test qilinadi). */
export function processScannerKey(
  state: ScannerBufferState,
  key: string,
  now: number,
  config: ScannerConfig = {},
): { nextState: ScannerBufferState; barcode: string | null } {
  const maxGapMs = config.maxGapMs ?? 50;
  const minLength = config.minLength ?? 4;

  if (key === 'Enter') {
    const gapOk = state.lastTime > 0 && now - state.lastTime <= maxGapMs * 2;
    const code = gapOk && state.buffer.length >= minLength ? state.buffer : null;
    return { nextState: { buffer: '', lastTime: 0 }, barcode: code };
  }

  // Faqat bitta bosma belgini yig'amiz (Shift, F2 va boshqalar emas)
  if (key.length !== 1) {
    return { nextState: state, barcode: null };
  }

  const fresh = state.lastTime === 0 || now - state.lastTime > maxGapMs;
  const buffer = fresh ? key : state.buffer + key;
  return { nextState: { buffer, lastTime: now }, barcode: null };
}

/** Noma'lum shtrix-kod uchun qisqa ovozli signal (brauzer qo'llamasa jim o'tadi). */
export function playScanErrorBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 320;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
    setTimeout(() => {
      void ctx.close();
    }, 250);
  } catch {
    // Test muhiti yoki ovoz bloklangan brauzerda jim o'tamiz
  }
}

export interface UseBarcodeScannerOptions extends ScannerConfig {
  enabled: boolean;
  onScan: (barcode: string) => void;
}

export function useBarcodeScanner({
  enabled,
  onScan,
  maxGapMs = 50,
  minLength = 4,
}: UseBarcodeScannerOptions): void {
  const stateRef = useRef<ScannerBufferState>({ buffer: '', lastTime: 0 });
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!enabled) {
      stateRef.current = { buffer: '', lastTime: 0 };
      return undefined;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const { nextState, barcode } = processScannerKey(stateRef.current, e.key, Date.now(), {
        maxGapMs,
        minLength,
      });
      stateRef.current = nextState;
      if (barcode) {
        e.preventDefault();
        onScanRef.current(barcode);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [enabled, maxGapMs, minLength]);
}
