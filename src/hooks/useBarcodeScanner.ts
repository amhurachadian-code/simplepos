import { useEffect, useRef } from 'react';

/**
 * Mendeteksi input barcode dari scanner USB yang berperilaku seperti keyboard.
 * Scanner mengetik karakter dengan cepat lalu menekan Enter.
 */
export function useBarcodeScanner(onScan: (code: string) => void, active = true) {
  const bufferRef = useRef('');
  const lastTimeRef = useRef(0);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      if (e.key === 'Enter') {
        const code = bufferRef.current.trim();
        if (code.length >= 4) {
          onScanRef.current(code);
        }
        bufferRef.current = '';
        lastTimeRef.current = 0;
        return;
      }
      const now = Date.now();
      const elapsed = now - lastTimeRef.current;
      lastTimeRef.current = now;
      if (elapsed > 100) {
        bufferRef.current = '';
      }
      if (e.key.length === 1) {
        bufferRef.current += e.key;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active]);
}
