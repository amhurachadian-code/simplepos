import { describe, it, expect } from 'vitest';
import {
  calcCartSubtotal,
  calcChange,
  calcDiscount,
  calcItemSubtotal,
  calcTax,
  calcTotal,
} from '@/utils/calc';
import type { CartItem } from '@/types';

const item = (price: number, quantity: number): CartItem => ({
  productId: 'PRD001',
  name: 'Produk',
  sku: 'SKU001',
  barcode: null,
  price,
  quantity,
  stock: 100,
  unit: 'pcs',
});

describe('calcCartSubtotal', () => {
  it('menjumlahkan harga x kuantitas dalam integer', () => {
    expect(calcCartSubtotal([item(4000, 2), item(5000, 3)])).toBe(23000);
  });
  it('mengembalikan 0 untuk keranjang kosong', () => {
    expect(calcCartSubtotal([])).toBe(0);
  });
});

describe('calcItemSubtotal', () => {
  it('mengalikan harga dan kuantitas', () => {
    expect(calcItemSubtotal(4000, 5)).toBe(20000);
  });
});

describe('calcDiscount', () => {
  it('membatasi diskon pada subtotal', () => {
    expect(calcDiscount(10000, 15000)).toBe(10000);
  });
  it('tidak membiarkan diskon negatif', () => {
    expect(calcDiscount(10000, -500)).toBe(0);
  });
  it('membulatkan diskon', () => {
    expect(calcDiscount(10000, 3333.6)).toBe(3334);
  });
});

describe('calcTax', () => {
  it('menghitung pajak dari subtotal-diskon', () => {
    expect(calcTax(100000, 10000, 10)).toBe(9000);
  });
  it('mengembalikan 0 untuk rate negatif', () => {
    expect(calcTax(100000, 0, -5)).toBe(0);
  });
});

describe('calcTotal', () => {
  it('menghitung total = subtotal - diskon + pajak', () => {
    expect(calcTotal(100000, 10000, 9000)).toBe(99000);
  });
  it('tidak membiarkan total negatif', () => {
    expect(calcTotal(10000, 20000, 0)).toBe(0);
  });
});

describe('calcChange', () => {
  it('menghitung kembalian', () => {
    expect(calcChange(100000, 95000)).toBe(5000);
  });
  it('tidak membiarkan kembalian negatif (uang kurang)', () => {
    expect(calcChange(50000, 95000)).toBe(0);
  });
});
