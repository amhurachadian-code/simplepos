import { useState, type ReactNode } from 'react';
import { Building2, Palette, ReceiptText, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useSettingsStore } from '@/stores/settingsStore';
import { useDataStore } from '@/stores/dataStore';
import { toast } from '@/stores/uiStore';

function Card({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface shadow-card">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        {icon}
        <div>
          <h2 className="text-section-title font-semibold text-text-primary">{title}</h2>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function SettingsPage() {
  const settings = useSettingsStore((s) => s.settings);
  const updateStore = useSettingsStore((s) => s.updateStore);
  const updateTransaction = useSettingsStore((s) => s.updateTransaction);
  const updateAppearance = useSettingsStore((s) => s.updateAppearance);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const resetData = useDataStore((s) => s.resetData);

  const [store, setStore] = useState(settings.store);
  const [transaction, setTransaction] = useState(settings.transaction);
  const [appearance, setAppearance] = useState(settings.appearance);
  const [resetOpen, setResetOpen] = useState(false);

  const saveStore = () => {
    const res = updateStore(store);
    if (!res.ok) {
      toast(res.error ?? 'Gagal menyimpan pengaturan toko.', 'error');
      return;
    }
    toast('Pengaturan toko disimpan.', 'success');
  };

  const saveTransaction = () => {
    const res = updateTransaction({
      taxRate: Math.max(0, Math.round(Number(transaction.taxRate) || 0)),
      defaultDiscount: Math.max(0, Math.round(Number(transaction.defaultDiscount) || 0)),
      transactionPrefix: transaction.transactionPrefix.trim() || 'TRX',
      receiptSize: transaction.receiptSize,
    });
    if (!res.ok) {
      toast(res.error ?? 'Gagal menyimpan pengaturan transaksi.', 'error');
      return;
    }
    toast('Pengaturan transaksi disimpan.', 'success');
  };

  const saveAppearance = () => {
    updateAppearance(appearance);
    toast('Pengaturan tampilan disimpan.', 'success');
  };

  const handleReset = () => {
    resetData();
    resetSettings();
    const fresh = useSettingsStore.getState().settings;
    setStore(fresh.store);
    setTransaction(fresh.transaction);
    setAppearance(fresh.appearance);
    setResetOpen(false);
    toast('Data demo berhasil direset ke kondisi awal.', 'success');
  };

  return (
    <div>
      <PageHeader title="Pengaturan" description="Konfigurasi toko, transaksi, dan tampilan aplikasi" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          icon={<Building2 className="h-5 w-5 text-primary-600" />}
          title="Informasi Toko"
          description="Data yang tampil pada struk dan header aplikasi"
        >
          <div className="space-y-4">
            <Input
              label="Nama Toko"
              value={store.storeName}
              onChange={(e) => setStore((s) => ({ ...s, storeName: e.target.value }))}
            />
            <Input
              label="Alamat"
              value={store.storeAddress}
              onChange={(e) => setStore((s) => ({ ...s, storeAddress: e.target.value }))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Telepon"
                value={store.storePhone}
                onChange={(e) => setStore((s) => ({ ...s, storePhone: e.target.value }))}
              />
              <Input
                label="Email"
                type="email"
                value={store.storeEmail}
                onChange={(e) => setStore((s) => ({ ...s, storeEmail: e.target.value }))}
              />
            </div>
            <Input
              label="Footer Struk"
              value={store.receiptFooter}
              onChange={(e) => setStore((s) => ({ ...s, receiptFooter: e.target.value }))}
              hint="Pesan penutup pada bagian bawah struk."
            />
            <div className="flex justify-end">
              <Button onClick={saveStore}>Simpan Pengaturan Toko</Button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card
            icon={<ReceiptText className="h-5 w-5 text-primary-600" />}
            title="Pengaturan Transaksi"
            description="Pajak, diskon default, dan format struk"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Pajak (%)"
                  type="number"
                  min={0}
                  value={transaction.taxRate}
                  onChange={(e) =>
                    setTransaction((t) => ({ ...t, taxRate: Number(e.target.value) || 0 }))
                  }
                />
                <Input
                  label="Diskon Default (Rp)"
                  type="number"
                  min={0}
                  value={transaction.defaultDiscount}
                  onChange={(e) =>
                    setTransaction((t) => ({
                      ...t,
                      defaultDiscount: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Prefix Transaksi"
                  value={transaction.transactionPrefix}
                  onChange={(e) =>
                    setTransaction((t) => ({ ...t, transactionPrefix: e.target.value }))
                  }
                  placeholder="TRX"
                />
                <Select
                  label="Ukuran Struk"
                  value={transaction.receiptSize}
                  onChange={(e) =>
                    setTransaction((t) => ({
                      ...t,
                      receiptSize: e.target.value as '58mm' | '80mm',
                    }))
                  }
                  options={[
                    { value: '58mm', label: '58 mm' },
                    { value: '80mm', label: '80 mm' },
                  ]}
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={saveTransaction}>Simpan Pengaturan Transaksi</Button>
              </div>
            </div>
          </Card>

          <Card
            icon={<Palette className="h-5 w-5 text-primary-600" />}
            title="Tampilan"
            description="Preferensi tampilan aplikasi"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-text-primary">Mode Terang</p>
                  <p className="text-xs text-text-secondary">Tema utama aplikasi adalah light mode.</p>
                </div>
                <Switch
                  checked={appearance.lightMode}
                  onChange={(checked) => setAppearance((a) => ({ ...a, lightMode: checked }))}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-text-primary">Sidebar Dicollapse</p>
                  <p className="text-xs text-text-secondary">
                    Ciutkan sidebar menu secara default.
                  </p>
                </div>
                <Switch
                  checked={appearance.sidebarCollapsed}
                  onChange={(checked) => setAppearance((a) => ({ ...a, sidebarCollapsed: checked }))}
                />
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={saveAppearance}>
                  Simpan Pengaturan Tampilan
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/50 shadow-card xl:col-span-2">
          <div className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-100 p-2">
                <RotateCcw className="h-5 w-5 text-danger" />
              </div>
              <div>
                <h2 className="text-section-title font-semibold text-text-primary">
                  Reset Data Demo
                </h2>
                <p className="text-sm text-text-secondary">
                  Kembalikan produk, kategori, transaksi, pengguna, dan pengaturan ke kondisi awal.
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>
            <Button variant="danger" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" /> Reset Data
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Data Demo"
        message="Yakin ingin mereset seluruh data demo? Semua transaksi dan perubahan akan dikembalikan ke kondisi awal."
        confirmLabel="Ya, Reset"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
