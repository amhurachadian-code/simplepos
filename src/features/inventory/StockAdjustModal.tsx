import { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useDataStore } from '@/stores/dataStore';
import { useCurrentUser } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { formatCurrency } from '@/utils/money';
import type { Product } from '@/types';

export type StockMode = 'stock_in' | 'stock_out' | 'adjust';

export interface StockAdjustModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  mode: StockMode;
}

export function StockAdjustModal({ open, onClose, product, mode }: StockAdjustModalProps) {
  const stockIn = useDataStore((s) => s.stockIn);
  const stockOut = useDataStore((s) => s.stockOut);
  const adjustStock = useDataStore((s) => s.adjustStock);
  const user = useCurrentUser();
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setQuantity('');
      setNotes('');
      setError(null);
    }
  }, [open, mode, product?.id]);

  const title = useMemo(() => {
    if (!product) return '';
    if (mode === 'stock_in') return `Stok Masuk — ${product.name}`;
    if (mode === 'stock_out') return `Stok Keluar — ${product.name}`;
    return `Penyesuaian — ${product.name}`;
  }, [product, mode]);

  const handleSubmit = () => {
    if (!product) return;
    setError(null);
    const actor = { id: user?.id ?? 'USR000', name: user?.name ?? 'Kasir' };
    if (mode === 'adjust') {
      if (quantity.trim() === '') {
        setError('Stok baru wajib diisi.');
        return;
      }
      const newStock = Math.round(Number(quantity));
      if (!Number.isInteger(newStock) || newStock < 0) {
        setError('Stok baru harus bilangan bulat non-negatif.');
        return;
      }
      const res = adjustStock(product.id, newStock, actor, notes);
      if (!res.ok) {
        setError(res.error ?? 'Gagal menyesuaikan stok.');
        return;
      }
      toast(`Stok ${product.name} disesuaikan menjadi ${newStock}.`, 'success');
    } else {
      const qty = Math.round(Number(quantity));
      if (!Number.isInteger(qty) || qty <= 0) {
        setError('Kuantitas harus bilangan bulat positif.');
        return;
      }
      const res =
        mode === 'stock_in'
          ? stockIn(product.id, qty, actor, notes)
          : stockOut(product.id, qty, actor, notes);
      if (!res.ok) {
        setError(res.error ?? 'Gagal mengubah stok.');
        return;
      }
      toast(
        mode === 'stock_in'
          ? `Stok ${product.name} bertambah ${qty}.`
          : `Stok ${product.name} berkurang ${qty}.`,
        'success',
      );
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant={mode === 'stock_out' ? 'danger' : 'primary'}
            onClick={handleSubmit}
          >
            Simpan
          </Button>
        </>
      }
    >
      {product && (
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Stok saat ini</span>
              <span className="font-semibold">
                {product.stock} {product.unit}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-text-secondary">Harga jual</span>
              <span className="font-semibold">{formatCurrency(product.sellingPrice)}</span>
            </div>
          </div>

          <Input
            label={mode === 'adjust' ? 'Stok Baru *' : 'Kuantitas *'}
            type="number"
            min={0}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={mode === 'adjust' ? 'Stok yang diinginkan' : 'Jumlah'}
            error={error ?? undefined}
          />

          <Input
            label="Catatan"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={mode === 'stock_in' ? 'Contoh: Pembelian dari supplier' : mode === 'stock_out' ? 'Contoh: Rusak / exp' : 'Contoh: Stock opname'}
          />
        </div>
      )}
    </Modal>
  );
}
