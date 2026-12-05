import type { PaymentMethod, StockMovementType, TransactionStatus } from '@/types';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  transfer: 'Transfer Bank',
  qris: 'QRIS',
  debit: 'Kartu Debit',
  ewallet: 'E-Wallet',
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  'cash',
  'transfer',
  'qris',
  'debit',
  'ewallet',
];

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export const STOCK_MOVEMENT_LABELS: Record<StockMovementType, string> = {
  stock_in: 'Stok Masuk',
  stock_out: 'Stok Keluar',
  adjustment: 'Penyesuaian',
  sales: 'Penjualan',
  cancellation_return: 'Pengembalian Batal',
};

export const MOVEMENT_TYPES: StockMovementType[] = [
  'stock_in',
  'stock_out',
  'adjustment',
];

export const ROLE_LABELS: Record<string, string> = {
  owner: 'Pemilik',
  admin: 'Admin',
  cashier: 'Kasir',
};

/** Nominal uang cepat untuk pembayaran tunai. */
export const QUICK_AMOUNTS = [20000, 50000, 100000, 200000, 500000, 1000000];
