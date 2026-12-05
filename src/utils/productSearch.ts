import type { Product } from '@/types';

/** Cari produk berdasarkan nama, SKU, atau barcode, dengan filter kategori opsional. */
export function searchProducts(
  products: Product[],
  query: string,
  categoryId?: string,
): Product[] {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    if (categoryId && categoryId !== 'all' && p.categoryId !== categoryId) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.barcode ?? '').toLowerCase().includes(q)
    );
  });
}

/** Cari produk berdasarkan nilai barcode yang tepat (setelah normalisasi). */
export function findProductByBarcode(products: Product[], code: string): Product | null {
  const normalized = code.trim();
  if (!normalized) return null;
  return products.find((p) => p.barcode === normalized) ?? null;
}
