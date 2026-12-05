/**
 * Format dan konversi uang.
 * Semua nominal disimpan sebagai integer Rupiah (bukan floating point).
 */

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(amount);
}

export function toInteger(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount);
}
