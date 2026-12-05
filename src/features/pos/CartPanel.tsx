import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCartStore } from '@/stores/cartStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { calcCartSubtotal, calcDiscount, calcTax, calcTotal } from '@/utils/calc';
import { formatCurrency } from '@/utils/money';
import { toast } from '@/stores/uiStore';

export interface CartPanelProps {
  discount: number;
  onDiscountChange: (value: number) => void;
  onCheckout: () => void;
}

export function CartPanel({ discount, onDiscountChange, onCheckout }: CartPanelProps) {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const taxRate = useSettingsStore((s) => s.settings.transaction.taxRate);

  const subtotal = calcCartSubtotal(items);
  const appliedDiscount = calcDiscount(subtotal, discount);
  const tax = calcTax(subtotal, appliedDiscount, taxRate);
  const total = calcTotal(subtotal, appliedDiscount, tax);

  const handleChangeQty = (productId: string, delta: number) => {
    const item = items.find((i) => i.productId === productId);
    if (!item) return;
    const result = updateQuantity(productId, item.quantity + delta);
    if (!result.ok && result.error) toast(result.error, 'error');
  };

  const handleDiscount = (value: string) => {
    const num = Number(value);
    onDiscountChange(Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0);
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary-600" />
          <h2 className="text-sm font-semibold text-text-primary">Keranjang</h2>
          {items.length > 0 && (
            <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
              {items.length}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clear()}
            className="text-xs font-medium text-slate-500 hover:text-danger"
          >
            Kosongkan
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Keranjang kosong"
            description="Pilih produk di sebelah kiri atau scan barcode untuk menambahkan."
          />
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.productId}
                className="rounded-lg border border-border p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {item.name}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {formatCurrency(item.price)} / {item.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Hapus ${item.name}`}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleChangeQty(item.productId, -1)}
                      disabled={item.quantity <= 1}
                      aria-label="Kurangi kuantitas"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleChangeQty(item.productId, 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label="Tambah kuantitas"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-text-primary">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-border p-4">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Subtotal</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">Diskon (Rp)</span>
            <input
              type="number"
              min={0}
              value={discount || ''}
              onChange={(e) => handleDiscount(e.target.value)}
              placeholder="0"
              className="h-8 w-28 rounded-md border border-border px-2 text-right text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Pajak ({taxRate}%)</span>
            <span className="font-medium">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-primary-700">{formatCurrency(total)}</span>
          </div>
        </div>
        <Button
          className="mt-4 w-full"
          size="lg"
          disabled={items.length === 0}
          onClick={onCheckout}
        >
          Checkout
        </Button>
      </div>
    </div>
  );
}
