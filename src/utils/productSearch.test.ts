import { describe, it, expect } from 'vitest';
import { findProductByBarcode, searchProducts } from '@/utils/productSearch';
import { MOCK_PRODUCTS } from '@/mock-data/products';

describe('searchProducts', () => {
  it('mencari berdasarkan nama', () => {
    const res = searchProducts(MOCK_PRODUCTS, 'air mineral');
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].name).toBe('Air Mineral 600ml');
  });
  it('mencari berdasarkan SKU', () => {
    const res = searchProducts(MOCK_PRODUCTS, 'SKU005');
    expect(res).toHaveLength(1);
    expect(res[0].name).toBe('Indomie Goreng 85g');
  });
  it('mencari berdasarkan barcode', () => {
    const res = searchProducts(MOCK_PRODUCTS, '899000010001');
    expect(res).toHaveLength(1);
    expect(res[0].sku).toBe('SKU010');
  });
  it('memfilter kategori', () => {
    const res = searchProducts(MOCK_PRODUCTS, '', 'CAT001');
    expect(res.every((p) => p.categoryId === 'CAT001')).toBe(true);
  });
});

describe('findProductByBarcode', () => {
  it('menemukan produk berdasarkan barcode tepat', () => {
    const p = findProductByBarcode(MOCK_PRODUCTS, '899000001001');
    expect(p?.name).toBe('Air Mineral 600ml');
  });
  it('mengembalikan null jika barcode tidak ditemukan', () => {
    expect(findProductByBarcode(MOCK_PRODUCTS, '999999')).toBeNull();
  });
  it('mengembalikan null untuk input kosong', () => {
    expect(findProductByBarcode(MOCK_PRODUCTS, '')).toBeNull();
  });
});
