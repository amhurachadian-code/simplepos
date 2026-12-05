import { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Printer, CreditCard, QrCode, Landmark, Wallet } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Receipt } from '@/components/shared/Receipt';
import { useCartStore } from '@/stores/cartStore';
import { useDataStore } from '@/stores/dataStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCurrentUser } from '@/stores/authStore';
import { doPrint, toast } from '@/stores/uiStore';
import { calcCartSubtotal, calcChange, calcDiscount, calcTax, calcTotal } from '@/utils/calc';
import { formatCurrency } from '@/utils/money';
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, QUICK_AMOUNTS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { PaymentMethod, Transaction } from '@/types';

const METHOD_ICONS: Record<PaymentMethod, typeof Banknote> = {
  cash: Banknote,
  transfer: Landmark,
  qris: QrCode,
  debit: CreditCard,
  ewallet: Wallet,
};

export interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  discount: number;
  onDiscountChange: (value: number) => void;
}

export function CheckoutModal({ open, onClose, discount, onDiscountChange }: CheckoutModalProps) {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const checkout = useDataStore((s) => s.checkout);
  const settings = useSettingsStore((s) => s.settings);
  const user = useCurrentUser();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountInput, setAmountInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState<Transaction | null>(null);

  const taxRate = settings.transaction.taxRate;
  const subtotal = useMemo(() => calcCartSubtotal(items), [items]);
  const appliedDiscount = calcDiscount(subtotal, discount);
  const tax = calcTax(subtotal, appliedDiscount, taxRate);
  const total = calcTotal(subtotal, appliedDiscount, tax);
  const amountPaid = paymentMethod === 'cash' ? Math.round(Number(amountInput) || 0) : total;
  const change = calcChange(amountPaid, total);

  const reset = () => {
    setPaymentMethod('cash');
    setAmountInput('');
    setError(null);
    setProcessing(false);
    setSuccess(null);
  };

  const handleClose = () => {
    if (processing) return;
    if (success) reset();
    onClose();
  };

  const handleConfirm = () => {
    if (processing) return;
    setError(null);
    if (items.length === 0) {
      setError('Keranjang masih kosong.');
      return;
    }
    if (paymentMethod === 'cash' && amountPaid < total) {
      setError('Pembayaran tunai kurang dari total tagihan.');
      return;
    }
    setProcessing(true);
    const result = checkout(
      {
        items,
        discount: appliedDiscount,
        paymentMethod,
        amountPaid,
        taxRate,
        transactionPrefix: settings.transaction.transactionPrefix,
      },
      { id: user?.id ?? 'USR000', name: user?.name ?? 'Kasir' },
    );
    setProcessing(false);
    if (!result.ok) {
      setError(result.error ?? 'Transaksi gagal diproses.');
      toast(result.error ?? 'Transaksi gagal diproses.', 'error');
      return;
    }
    clear();
    onDiscountChange(settings.transaction.defaultDiscount);
    setSuccess(result.data ?? null);
    toast('Transaksi berhasil disimpan.', 'success');
  };

  if (success) {
    return (
      <Modal
        open={open}
        onClose={handleClose}
        title="Transaksi Berhasil"
        size="lg"
        hideClose
        footer={
          <>
            <Button variant="outline" onClick={handleClose}>
              Transaksi Baru
            </Button>
            <Button onClick={() => doPrint(success)}>
              <Printer className="h-4 w-4" /> Cetak Struk
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-text-primary">{success.id}</p>
            <p className="text-sm text-text-secondary">
              Total {formatCurrency(success.total)} ·{' '}
              {PAYMENT_METHOD_LABELS[success.paymentMethod]}
            </p>
          </div>
          <div className="w-full rounded-lg border border-border bg-slate-50 p-3">
            <Receipt transaction={success} settings={settings} />
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Checkout"
      description="Selesaikan transaksi pembayaran"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={processing}>
            Batal
          </Button>
          <Button onClick={handleConfirm} loading={processing} disabled={items.length === 0}>
            Konfirmasi Pembayaran
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-sm">
            <div className="flex justify-between text-text-secondary">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Diskon</span>
              <span>-{formatCurrency(appliedDiscount)}</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Pajak ({taxRate}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 font-bold text-text-primary">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Diskon (Rp)</label>
            <input
              type="number"
              min={0}
              value={discount || ''}
              onChange={(e) => onDiscountChange(Math.max(0, Math.round(Number(e.target.value) || 0)))}
              placeholder="0"
              className="h-10 w-full rounded-lg border border-border px-3 text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Metode Pembayaran</label>
          <div className="grid grid-cols-5 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const Icon = METHOD_ICONS[method];
              const active = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(method);
                    setError(null);
                  }}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg border p-2 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-border text-slate-600 hover:bg-slate-50',
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {PAYMENT_METHOD_LABELS[method]}
                </button>
              );
            })}
          </div>
        </div>

        {paymentMethod === 'cash' ? (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Uang Diterima
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                Rp
              </span>
              <input
                type="number"
                min={0}
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setError(null);
                }}
                placeholder="0"
                className="h-11 w-full rounded-lg border border-border pl-10 pr-3 text-right text-base font-semibold focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(amount));
                    setError(null);
                  }}
                  className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-primary-600 hover:bg-primary-50"
                >
                  {formatCurrency(amount)}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
              <span className="text-text-secondary">Kembalian</span>
              <span className={cn('font-bold', change > 0 ? 'text-success' : 'text-text-primary')}>
                {formatCurrency(change)}
              </span>
            </div>
            {amountPaid >= total && amountPaid > 0 && total > 0 && change === 0 && (
              <p className="mt-1 text-xs text-warning">
                Uang diterima pas dengan total tagihan.
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-slate-50 p-3 text-sm text-text-secondary">
            <p>
              Pembayaran <span className="font-medium text-text-primary">{PAYMENT_METHOD_LABELS[paymentMethod]}</span>{' '}
              dicatat manual sebesar <span className="font-semibold text-text-primary">{formatCurrency(total)}</span>.
              Tidak ada kembalian.
            </p>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
