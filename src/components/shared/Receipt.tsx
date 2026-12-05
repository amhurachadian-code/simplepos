import type { Settings, Transaction } from '@/types';
import { PAYMENT_METHOD_LABELS } from '@/utils/constants';
import { formatDateTime } from '@/utils/format';
import { formatCurrency } from '@/utils/money';
import { cn } from '@/utils/cn';

export interface ReceiptProps {
  transaction: Transaction;
  settings: Settings;
  className?: string;
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between gap-2">
      <span className={cn(bold && 'font-bold')}>{label}</span>
      <span className={cn('text-right', bold && 'font-bold')}>{value}</span>
    </div>
  );
}

export function Receipt({ transaction, settings, className }: ReceiptProps) {
  const sizeClass = settings.transaction.receiptSize === '58mm' ? 'receipt-58' : 'receipt-80';
  const { store } = settings;
  return (
    <div className={cn('receipt', sizeClass, className)}>
      <div className="text-center">
        <p className="text-base font-bold uppercase">{store.storeName}</p>
        {store.storeAddress && <p className="text-[11px]">{store.storeAddress}</p>}
        {store.storePhone && <p className="text-[11px]">Telp: {store.storePhone}</p>}
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-0.5 text-[11px]">
        <Line label="No. Transaksi" value={transaction.id} />
        <Line label="Tanggal" value={formatDateTime(transaction.date)} />
        <Line label="Kasir" value={transaction.cashierName} />
        <Line label="Metode" value={PAYMENT_METHOD_LABELS[transaction.paymentMethod]} />
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-1 text-[11px]">
        {transaction.items.map((item) => (
          <div key={item.id}>
            <p className="font-medium">{item.productName}</p>
            <div className="flex justify-between gap-2">
              <span>
                {item.quantity} x {formatCurrency(item.price)}
              </span>
              <span>{formatCurrency(item.subtotal)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="space-y-0.5 text-[11px]">
        <Line label="Subtotal" value={formatCurrency(transaction.subtotal)} />
        {transaction.discount > 0 && (
          <Line label="Diskon" value={`-${formatCurrency(transaction.discount)}`} />
        )}
        {transaction.tax > 0 && (
          <Line label="Pajak" value={formatCurrency(transaction.tax)} />
        )}
        <Line label="TOTAL" value={formatCurrency(transaction.total)} bold />
        <Line label="Bayar" value={formatCurrency(transaction.amountPaid)} />
        <Line label="Kembalian" value={formatCurrency(transaction.change)} />
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="text-center text-[11px]">
        {store.receiptFooter && <p>{store.receiptFooter}</p>}
        <p className="mt-1">***</p>
      </div>
    </div>
  );
}
