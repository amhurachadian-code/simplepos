import type { Category, PaymentMethod, Product, Transaction } from '@/types';

export interface ReportSummary {
  grossSales: number;
  netSales: number;
  totalTransactions: number;
  totalItemsSold: number;
  totalDiscount: number;
  totalTax: number;
  averageTransactionValue: number;
}

export function isCompleted(transaction: Transaction): boolean {
  return transaction.status === 'completed';
}

/** Laporan hanya dihitung dari transaksi completed. */
export function summarizeTransactions(transactions: Transaction[]): ReportSummary {
  const completed = transactions.filter(isCompleted);
  const grossSales = completed.reduce((s, t) => s + t.subtotal, 0);
  const netSales = completed.reduce((s, t) => s + t.total, 0);
  const totalDiscount = completed.reduce((s, t) => s + t.discount, 0);
  const totalTax = completed.reduce((s, t) => s + t.tax, 0);
  const totalItemsSold = completed.reduce(
    (s, t) => s + t.items.reduce((a, i) => a + i.quantity, 0),
    0,
  );
  return {
    grossSales,
    netSales,
    totalTransactions: completed.length,
    totalItemsSold,
    totalDiscount,
    totalTax,
    averageTransactionValue: completed.length
      ? Math.round(netSales / completed.length)
      : 0,
  };
}

export function filterByDateRange(
  transactions: Transaction[],
  from?: Date,
  to?: Date,
): Transaction[] {
  return transactions.filter((t) => {
    const date = new Date(t.date);
    if (from && date < from) return false;
    if (to && date > to) return false;
    return true;
  });
}

export interface DailySalePoint {
  date: string;
  label: string;
  total: number;
  transactions: number;
}

/** Agregasi penjualan harian untuk N hari terakhir (transaksi completed). */
export function groupSalesByDay(transactions: Transaction[], days: number): DailySalePoint[] {
  const points: DailySalePoint[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const dayStart = new Date(day);
    const dayEnd = new Date(day);
    dayEnd.setDate(day.getDate() + 1);
    const dayTx = transactions.filter(
      (t) =>
        isCompleted(t) &&
        new Date(t.date) >= dayStart &&
        new Date(t.date) < dayEnd,
    );
    points.push({
      date: day.toISOString().slice(0, 10),
      label: day.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      total: dayTx.reduce((s, t) => s + t.total, 0),
      transactions: dayTx.length,
    });
  }
  return points;
}

export interface ProductSalesRow {
  productId: string;
  productName: string;
  sku: string | null;
  quantity: number;
  revenue: number;
}

/** Produk terlaris berdasarkan kuantitas terjual. */
export function topSellingProducts(
  transactions: Transaction[],
  limit = 5,
): ProductSalesRow[] {
  const map = new Map<string, ProductSalesRow>();
  for (const t of transactions.filter(isCompleted)) {
    for (const item of t.items) {
      const existing = map.get(item.productId) ?? {
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.subtotal;
      map.set(item.productId, existing);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, limit);
}

export interface CategorySalesRow {
  categoryId: string;
  categoryName: string;
  quantity: number;
  revenue: number;
}

export function categorySales(
  transactions: Transaction[],
  products: Product[],
  categories: Category[],
): CategorySalesRow[] {
  const productToCategory = new Map<string, string>();
  for (const p of products) productToCategory.set(p.id, p.categoryId);
  const map = new Map<string, CategorySalesRow>();
  for (const t of transactions.filter(isCompleted)) {
    for (const item of t.items) {
      const categoryId = productToCategory.get(item.productId) ?? 'uncategorized';
      const cat = categories.find((c) => c.id === categoryId);
      const key = cat?.id ?? 'uncategorized';
      const existing = map.get(key) ?? {
        categoryId: key,
        categoryName: cat?.name ?? 'Tanpa Kategori',
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.subtotal;
      map.set(key, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
}

export interface PaymentMethodRow {
  method: PaymentMethod;
  count: number;
  total: number;
}

export function paymentMethodBreakdown(transactions: Transaction[]): PaymentMethodRow[] {
  const map = new Map<PaymentMethod, PaymentMethodRow>();
  for (const t of transactions.filter(isCompleted)) {
    const existing = map.get(t.paymentMethod) ?? {
      method: t.paymentMethod,
      count: 0,
      total: 0,
    };
    existing.count += 1;
    existing.total += t.total;
    map.set(t.paymentMethod, existing);
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}
