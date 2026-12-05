import type { CartItem } from '@/types';

/**
 * Kalkulasi transaksi.
 * Semua operasi menggunakan integer Rupiah.
 */

export function calcCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/** Diskon dibatasi antara 0 dan subtotal. */
export function calcDiscount(subtotal: number, discount: number): number {
  if (!Number.isFinite(discount) || discount < 0) return 0;
  return Math.min(subtotal, Math.round(discount));
}

/** Pajak dihitung dari (subtotal - diskon) berdasarkan persentase. */
export function calcTax(subtotal: number, discount: number, taxRate: number): number {
  if (!Number.isFinite(taxRate) || taxRate < 0) return 0;
  const base = subtotal - discount;
  return Math.round((base * taxRate) / 100);
}

/** Total = subtotal - diskon + pajak. Tidak boleh negatif. */
export function calcTotal(subtotal: number, discount: number, tax: number): number {
  return Math.max(0, subtotal - discount + tax);
}

/** Kembalian = uang diterima - total. Tidak boleh negatif. */
export function calcChange(amountPaid: number, total: number): number {
  return Math.max(0, amountPaid - total);
}

/** Item subtotal = harga x kuantitas. */
export function calcItemSubtotal(price: number, quantity: number): number {
  return price * quantity;
}
