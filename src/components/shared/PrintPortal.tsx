import { useEffect } from 'react';
import { Receipt } from '@/components/shared/Receipt';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUiStore } from '@/stores/uiStore';

/**
 * Portal cetak. Dirender di luar #app-shell sehingga hanya struk
 * yang tampil saat dialog cetak browser (lihat print CSS).
 */
export function PrintPortal() {
  const transaction = useUiStore((s) => s.printTransaction);
  const setPrintTransaction = useUiStore((s) => s.setPrintTransaction);
  const settings = useSettingsStore((s) => s.settings);

  useEffect(() => {
    const clear = () => setPrintTransaction(null);
    window.addEventListener('afterprint', clear);
    return () => window.removeEventListener('afterprint', clear);
  }, [setPrintTransaction]);

  if (!transaction) return null;
  return (
    <div className="print-root">
      <Receipt transaction={transaction} settings={settings} />
    </div>
  );
}
