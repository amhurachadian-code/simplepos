import { useState } from 'react';
import { Printer, Ban } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDataStore } from '@/stores/dataStore';
import { useCurrentUser } from '@/stores/authStore';
import { doPrint, toast } from '@/stores/uiStore';
import { formatDateTime } from '@/utils/format';
import { formatCurrency } from '@/utils/money';
import { PAYMENT_METHOD_LABELS } from '@/utils/constants';
import type { Transaction } from '@/types';

export interface TransactionDetailModalProps {
  open: boolean;
  onClose: () => void;
  transactionId: string | null;
}

export function TransactionDetailModal({ open, onClose, transactionId }: TransactionDetailModalProps) {
  const transaction = useDataStore((s) =>
    s.transactions.find((t) => t.id === transactionId),
  );
  const cancelTransaction = useDataStore((s) => s.cancelTransaction);
  const user = useCurrentUser();
  const [reason, setReason] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

  const handleCancel = () => {
    if (!transaction) return;
    if (!reason.trim()) {
      toast('Alasan pembatalan wajib diisi.', 'error');
      return;
    }
    const res = cancelTransaction(
      transaction.id,
      reason,
      { id: user?.id ?? 'USR000', name: user?.name ?? 'Kasir' },
    );
    if (!res.ok) {
      toast(res.error ?? 'Gagal membatalkan transaksi.', 'error');
      return;
    }
    toast('Transaksi dibatalkan dan stok dikembalikan.', 'success');
    setReason('');
    setConfirmCancel(false);
  };

  const renderBody = (t: Transaction) => (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-4">
        <div>
          <p className="text-xs text-text-secondary">Tanggal</p>
          <p className="font-medium text-text-primary">{formatDateTime(t.date)}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Kasir</p>
          <p className="font-medium text-text-primary">{t.cashierName}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Metode</p>
          <p className="font-medium text-text-primary">{PAYMENT_METHOD_LABELS[t.paymentMethod]}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Status</p>
          <Badge variant={t.status === 'completed' ? 'success' : 'danger'}>
            {t.status === 'completed' ? 'Selesai' : 'Dibatalkan'}
          </Badge>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-text-primary">Item</h4>
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-text-secondary">Produk</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-text-secondary">Harga</th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-text-secondary">Qty</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-text-secondary">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {t.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 text-text-primary">{item.productName}</td>
                  <td className="px-3 py-2 text-right text-text-secondary">{formatCurrency(item.price)}</td>
                  <td className="px-3 py-2 text-center text-text-secondary">{item.quantity}</td>
                  <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border p-3 text-sm">
          <p className="text-xs text-text-secondary">Subtotal</p>
          <p className="font-medium">{formatCurrency(t.subtotal)}</p>
        </div>
        <div className="rounded-lg border border-border p-3 text-sm">
          <p className="text-xs text-text-secondary">Diskon</p>
          <p className="font-medium text-danger">-{formatCurrency(t.discount)}</p>
        </div>
        <div className="rounded-lg border border-border p-3 text-sm">
          <p className="text-xs text-text-secondary">Pajak</p>
          <p className="font-medium">{formatCurrency(t.tax)}</p>
        </div>
        <div className="rounded-lg border border-primary-100 bg-primary-50 p-3 text-sm">
          <p className="text-xs text-primary-700">Total</p>
          <p className="font-bold text-primary-700">{formatCurrency(t.total)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border p-3 text-sm">
          <p className="text-xs text-text-secondary">Dibayar</p>
          <p className="font-medium">{formatCurrency(t.amountPaid)}</p>
        </div>
        <div className="rounded-lg border border-border p-3 text-sm">
          <p className="text-xs text-text-secondary">Kembalian</p>
          <p className="font-medium text-success">{formatCurrency(t.change)}</p>
        </div>
      </div>

      {t.status === 'cancelled' && t.cancelReason && (
        <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm">
          <p className="text-xs font-semibold text-danger">Alasan Pembatalan</p>
          <p className="mt-0.5 text-text-primary">{t.cancelReason}</p>
        </div>
      )}

      {t.status === 'completed' && (
        <div className="rounded-lg border border-border p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-danger">
            <Ban className="h-4 w-4" /> Batalkan Transaksi
          </h4>
          <p className="mb-2 text-xs text-text-secondary">
            Pembatalan akan mengembalikan stok seluruh item dan menandai transaksi sebagai dibatalkan.
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Alasan pembatalan (wajib diisi)"
            rows={2}
            className="w-full rounded-lg border border-border p-2.5 text-sm focus:border-danger focus:ring-2 focus:ring-red-100"
          />
          <div className="mt-2 flex justify-end">
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmCancel(true)}
              disabled={!reason.trim()}
            >
              <Ban className="h-4 w-4" /> Konfirmasi Pembatalan
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Modal
        open={open && !!transaction}
        onClose={onClose}
        title={transaction ? `Detail ${transaction.id}` : 'Detail Transaksi'}
        size="xl"
        footer={
          transaction && (
            <>
              <Button variant="outline" onClick={onClose}>
                Tutup
              </Button>
              <Button
                variant={transaction.status === 'completed' ? 'primary' : 'outline'}
                onClick={() => doPrint(transaction)}
              >
                <Printer className="h-4 w-4" /> Cetak Struk
              </Button>
            </>
          )
        }
      >
        {transaction && renderBody(transaction)}
      </Modal>

      <ConfirmDialog
        open={confirmCancel}
        title="Batalkan Transaksi"
        message={`Yakin membatalkan transaksi ${transaction?.id}? Stok semua item akan dikembalikan.`}
        confirmLabel="Ya, Batalkan"
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}
