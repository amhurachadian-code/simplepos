import { describe, it, expect } from 'vitest';
import {
  categorySales,
  filterByDateRange,
  groupSalesByDay,
  isCompleted,
  paymentMethodBreakdown,
  summarizeTransactions,
  topSellingProducts,
} from '@/utils/reports';
import type { Category, Product, Transaction, TransactionItem } from '@/types';

function tx(
  id: string,
  status: 'completed' | 'cancelled',
  total: number,
  subtotal: number,
  discount = 0,
  items: TransactionItem[] = [],
): Transaction {
  return {
    id,
    date: new Date().toISOString(),
    cashierId: 'USR001',
    cashierName: 'Kasir',
    items,
    subtotal,
    discount,
    tax: 0,
    total,
    paymentMethod: 'cash',
    amountPaid: total,
    change: 0,
    status,
  };
}

function item(productId: string, name: string, quantity: number, price: number): TransactionItem {
  return { id: `I${productId}`, transactionId: 'T', productId, productName: name, sku: null, quantity, price, subtotal: price * quantity };
}

describe('summarizeTransactions', () => {
  it('hanya menghitung transaksi completed, mengabaikan batal', () => {
    const transactions = [
      tx('T1', 'completed', 95000, 100000, 5000, [item('P1', 'A', 2, 4000)]),
      tx('T2', 'completed', 50000, 50000, 0, [item('P2', 'B', 1, 5000)]),
      tx('T3', 'cancelled', 99999, 99999, 0, [item('P3', 'C', 9, 11111)]),
    ];
    const s = summarizeTransactions(transactions);
    expect(s.totalTransactions).toBe(2);
    expect(s.netSales).toBe(145000);
    expect(s.grossSales).toBe(150000);
    expect(s.totalDiscount).toBe(5000);
    expect(s.totalItemsSold).toBe(3);
    expect(s.averageTransactionValue).toBe(72500);
  });
  it('mengembalikan nol untuk tanpa transaksi', () => {
    const s = summarizeTransactions([]);
    expect(s.totalTransactions).toBe(0);
    expect(s.netSales).toBe(0);
    expect(s.averageTransactionValue).toBe(0);
  });
});

describe('isCompleted', () => {
  it('menandai status completed', () => {
    expect(isCompleted(tx('T', 'completed', 1, 1))).toBe(true);
    expect(isCompleted(tx('T', 'cancelled', 1, 1))).toBe(false);
  });
});

describe('groupSalesByDay', () => {
  it('menghasilkan N titik harian dan mengisi penjualan hari ini', () => {
    const now = new Date();
    const todayTx = tx('T1', 'completed', 100000, 100000, 0, []);
    todayTx.date = now.toISOString();
    const points = groupSalesByDay([todayTx], 7);
    expect(points).toHaveLength(7);
    const todayPoint = points[points.length - 1];
    expect(todayPoint.total).toBe(100000);
    expect(todayPoint.transactions).toBe(1);
  });
});

describe('topSellingProducts', () => {
  it('mengurutkan berdasarkan kuantitas dan mengabaikan batal', () => {
    const transactions = [
      tx('T1', 'completed', 100, 100, 0, [item('P1', 'A', 5, 10), item('P2', 'B', 2, 10)]),
      tx('T2', 'completed', 100, 100, 0, [item('P1', 'A', 3, 10)]),
      tx('T3', 'cancelled', 100, 100, 0, [item('P1', 'A', 100, 10)]),
    ];
    const top = topSellingProducts(transactions, 5);
    expect(top[0].productId).toBe('P1');
    expect(top[0].quantity).toBe(8);
    expect(top[1].productId).toBe('P2');
    expect(top[1].quantity).toBe(2);
  });
});

describe('paymentMethodBreakdown', () => {
  it('mengelompokkan per metode pembayaran hanya dari completed', () => {
    const transactions = [
      tx('T1', 'completed', 100, 100),
      tx('T2', 'completed', 200, 200),
      tx('T3', 'cancelled', 500, 500),
    ];
    transactions[0].paymentMethod = 'cash';
    transactions[1].paymentMethod = 'qris';
    const rows = paymentMethodBreakdown(transactions);
    const cash = rows.find((r) => r.method === 'cash');
    expect(cash?.count).toBe(1);
    expect(cash?.total).toBe(100);
    expect(rows.reduce((s, r) => s + r.count, 0)).toBe(2);
  });
});

describe('filterByDateRange', () => {
  it('memfilter berdasarkan rentang tanggal', () => {
    const base = new Date();
    const a = tx('T1', 'completed', 100, 100);
    a.date = new Date(base.getTime() - 5 * 86400000).toISOString();
    const b = tx('T2', 'completed', 100, 100);
    b.date = base.toISOString();
    const from = new Date(base.getTime() - 3 * 86400000);
    const to = new Date(base.getTime() + 86400000);
    const result = filterByDateRange([a, b], from, to);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('T2');
  });
});

function prod(id: string, categoryId: string): Product {
  return {
    id,
    sku: `S${id}`,
    name: `Produk ${id}`,
    categoryId,
    purchasePrice: null,
    sellingPrice: 1000,
    stock: 10,
    minStock: 1,
    unit: 'pcs',
    barcode: null,
    image: null,
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

const CATS: Category[] = [
  { id: 'CAT001', name: 'Minuman', description: '', icon: 'cup-soda', color: '#000', isActive: true },
  { id: 'CAT002', name: 'Makanan', description: '', icon: 'utensils', color: '#000', isActive: true },
];

describe('categorySales', () => {
  it('mengelompokkan penjualan berdasarkan kategori produk (bukan id produk)', () => {
    const products = [prod('P1', 'CAT001'), prod('P2', 'CAT002')];
    const transactions = [
      tx('T1', 'completed', 100, 100, 0, [item('P1', 'Air', 2, 1000), item('P2', 'Nasi', 1, 2000)]),
      tx('T2', 'completed', 100, 100, 0, [item('P1', 'Air', 1, 1000)]),
      tx('T3', 'cancelled', 999, 999, 0, [item('P1', 'Air', 99, 1000)]),
    ];
    const rows = categorySales(transactions, products, CATS);
    const minuman = rows.find((r) => r.categoryId === 'CAT001');
    const makanan = rows.find((r) => r.categoryId === 'CAT002');
    expect(minuman?.categoryName).toBe('Minuman');
    expect(minuman?.quantity).toBe(3);
    expect(minuman?.revenue).toBe(3000);
    expect(makanan?.categoryName).toBe('Makanan');
    expect(makanan?.quantity).toBe(1);
    // transaksi batal tidak ikut
    expect(rows.reduce((s, r) => s + r.quantity, 0)).toBe(4);
  });

  it('menandai produk tanpa kategori sebagai Tanpa Kategori', () => {
    const products = [prod('P9', 'CAT999')];
    const transactions = [tx('T1', 'completed', 100, 100, 0, [item('P9', 'X', 1, 100)])];
    const rows = categorySales(transactions, products, CATS);
    expect(rows[0].categoryName).toBe('Tanpa Kategori');
  });
});
