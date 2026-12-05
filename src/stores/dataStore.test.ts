import { beforeEach, describe, it, expect } from 'vitest';
import { useDataStore } from '@/stores/dataStore';
import { summarizeTransactions } from '@/utils/reports';
import type { CartItem, CheckoutInput, ProductInput } from '@/types';

const CASHIER = { id: 'USR001', name: 'Budi Santoso' };

function cartItem(
  productId: string,
  name: string,
  sku: string,
  price: number,
  quantity: number,
  stock: number,
): CartItem {
  return { productId, name, sku, barcode: null, price, quantity, stock, unit: 'pcs' };
}

function input(items: CartItem[], opts: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    items,
    discount: 0,
    paymentMethod: 'cash',
    amountPaid: 0,
    taxRate: 0,
    transactionPrefix: 'TRX',
    ...opts,
  };
}

function stockOf(id: string): number {
  return useDataStore.getState().products.find((p) => p.id === id)?.stock ?? -1;
}

beforeEach(() => {
  useDataStore.getState().resetData();
});

describe('checkout', () => {
  it('mengurangi stok tepat satu kali dan menyimpan transaksi', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 2, 120)], {
        amountPaid: 10000,
      }),
      CASHIER,
    );
    expect(res.ok).toBe(true);
    expect(stockOf('PRD001')).toBe(118);
    const s = useDataStore.getState();
    expect(s.transactions).toHaveLength(1);
    expect(s.transactions[0].total).toBe(8000);
    expect(s.transactions[0].change).toBe(2000);
    const mov = s.stockMovements[0];
    expect(mov.type).toBe('sales');
    expect(mov.quantity).toBe(2);
    expect(mov.previousStock).toBe(120);
    expect(mov.newStock).toBe(118);
  });

  it('menolak pembelian melebihi stok', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 121, 120)], { amountPaid: 500000 }),
      CASHIER,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/stok/i);
    expect(stockOf('PRD001')).toBe(120);
  });

  it('menolak pembayaran tunai kurang dari total', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 2, 120)], { amountPaid: 5000 }),
      CASHIER,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/kurang/i);
    expect(stockOf('PRD001')).toBe(120);
  });

  it('menolak produk nonaktif', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD024', 'Chocolatos Drink 10s', 'SKU024', 11000, 1, 26)], { amountPaid: 50000 }),
      CASHIER,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/nonaktif/i);
  });

  it('menyimpan snapshot harga yang tidak berubah saat produk diedit', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 2, 120)], { amountPaid: 10000 }),
      CASHIER,
    );
    expect(res.ok).toBe(true);
    const tx = res.data!;
    expect(tx.items[0].price).toBe(4000);

    const product = useDataStore.getState().products.find((p) => p.id === 'PRD001')!;
    const upd = useDataStore.getState().updateProduct(product.id, {
      sku: product.sku,
      name: product.name,
      categoryId: product.categoryId,
      purchasePrice: product.purchasePrice,
      sellingPrice: 9999,
      stock: product.stock,
      minStock: product.minStock,
      unit: product.unit,
      barcode: product.barcode,
      image: product.image,
      isActive: product.isActive,
    });
    expect(upd.ok).toBe(true);
    const after = useDataStore.getState().transactions.find((t) => t.id === tx.id)!;
    expect(after.items[0].price).toBe(4000);
    expect(after.items[0].subtotal).toBe(8000);
    expect(after.items[0].productName).toBe('Air Mineral 600ml');
  });

  it('mencegah keranjang kosong', () => {
    const res = useDataStore.getState().checkout(input([]), CASHIER);
    expect(res.ok).toBe(false);
  });
});

function validProductInput(overrides: Partial<ProductInput> = {}): ProductInput {
  return {
    sku: 'SKU-TEST',
    name: 'Produk Uji',
    categoryId: 'CAT001',
    purchasePrice: 1000,
    sellingPrice: 5000,
    stock: 10,
    minStock: 2,
    unit: 'pcs',
    barcode: null,
    image: null,
    isActive: true,
    ...overrides,
  };
}

describe('addProduct validation', () => {
  it('menolak stok NaN', () => {
    const res = useDataStore.getState().addProduct(validProductInput({ stock: NaN }));
    expect(res.ok).toBe(false);
  });
  it('menolak harga jual Infinity', () => {
    const res = useDataStore.getState().addProduct(validProductInput({ sellingPrice: Infinity }));
    expect(res.ok).toBe(false);
  });
  it('menolak SKU duplikat', () => {
    const first = useDataStore.getState().addProduct(validProductInput({ sku: 'SKU-UNIK' }));
    expect(first.ok).toBe(true);
    const dupe = useDataStore.getState().addProduct(validProductInput({ sku: 'sku-unik' }));
    expect(dupe.ok).toBe(false);
    expect(dupe.error).toMatch(/sudah digunakan/i);
  });
  it('menolak harga jual nol atau negatif', () => {
    expect(useDataStore.getState().addProduct(validProductInput({ sellingPrice: 0 })).ok).toBe(false);
    expect(useDataStore.getState().addProduct(validProductInput({ sellingPrice: -100 })).ok).toBe(false);
  });
  it('menolak stok negatif', () => {
    expect(useDataStore.getState().addProduct(validProductInput({ stock: -1 })).ok).toBe(false);
  });
  it('menambahkan produk valid', () => {
    const res = useDataStore.getState().addProduct(validProductInput());
    expect(res.ok).toBe(true);
    expect(useDataStore.getState().products.length).toBeGreaterThan(0);
  });
});

describe('cancelTransaction', () => {
  it('mengembalikan stok tepat satu kali dan menandai dibatalkan', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 2, 120)], { amountPaid: 10000 }),
      CASHIER,
    );
    const txId = res.data!.id;
    expect(stockOf('PRD001')).toBe(118);

    const cancel = useDataStore.getState().cancelTransaction(txId, 'Salah input', CASHIER);
    expect(cancel.ok).toBe(true);
    expect(stockOf('PRD001')).toBe(120);
    const t = useDataStore.getState().transactions.find((x) => x.id === txId)!;
    expect(t.status).toBe('cancelled');
    expect(t.cancelReason).toBe('Salah input');
    const mov = useDataStore.getState().stockMovements[0];
    expect(mov.type).toBe('cancellation_return');
    expect(mov.newStock).toBe(120);
  });

  it('menolak pembatalan tanpa alasan dan pembatalan kedua', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 1, 120)], { amountPaid: 10000 }),
      CASHIER,
    );
    const txId = res.data!.id;
    const noReason = useDataStore.getState().cancelTransaction(txId, '  ', CASHIER);
    expect(noReason.ok).toBe(false);
    expect(stockOf('PRD001')).toBe(119);

    const first = useDataStore.getState().cancelTransaction(txId, 'Batal', CASHIER);
    expect(first.ok).toBe(true);
    const second = useDataStore.getState().cancelTransaction(txId, 'Batal lagi', CASHIER);
    expect(second.ok).toBe(false);
    expect(stockOf('PRD001')).toBe(120);
  });

  it('transaksi batal tidak dihitung dalam laporan', () => {
    const res = useDataStore.getState().checkout(
      input([cartItem('PRD001', 'Air Mineral 600ml', 'SKU001', 4000, 2, 120)], { amountPaid: 10000 }),
      CASHIER,
    );
    const before = summarizeTransactions(useDataStore.getState().transactions);
    expect(before.totalTransactions).toBe(1);

    useDataStore.getState().cancelTransaction(res.data!.id, 'Batal', CASHIER);
    const after = summarizeTransactions(useDataStore.getState().transactions);
    expect(after.totalTransactions).toBe(0);
    expect(after.netSales).toBe(0);
  });
});
