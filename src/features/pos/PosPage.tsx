import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, ScanBarcode, SearchX } from 'lucide-react';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCard } from '@/features/pos/ProductCard';
import { CartPanel } from '@/features/pos/CartPanel';
import { CheckoutModal } from '@/features/pos/CheckoutModal';
import { useDataStore } from '@/stores/dataStore';
import { useCartStore } from '@/stores/cartStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { toast } from '@/stores/uiStore';
import { useDebounce } from '@/hooks/useDebounce';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { findProductByBarcode, searchProducts } from '@/utils/productSearch';
import { cn } from '@/utils/cn';

export function PosPage() {
  const products = useDataStore((s) => s.products);
  const categories = useDataStore((s) => s.categories);
  const addItem = useCartStore((s) => s.addItem);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [barcode, setBarcode] = useState('');
  const [discount, setDiscount] = useState(
    () => useSettingsStore.getState().settings.transaction.defaultDiscount,
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Rekonsiliasi keranjang terhadap stok saat ini saat halaman dibuka
  // (mis. setelah refresh atau stok berubah dari transaksi lain).
  useEffect(() => {
    const cart = useCartStore.getState();
    const products = useDataStore.getState().products;
    for (const item of [...cart.items]) {
      const p = products.find((x) => x.id === item.productId);
      const max = p ? p.stock : 0;
      if (item.quantity > max) {
        if (max <= 0) cart.removeItem(item.productId);
        else cart.updateQuantity(item.productId, max);
      }
    }
  }, []);

  const debouncedSearch = useDebounce(search, 200);

  const filtered = useMemo(
    () => searchProducts(products, debouncedSearch, categoryId),
    [products, debouncedSearch, categoryId],
  );

  const addByBarcode = (code: string) => {
    const product = findProductByBarcode(products, code);
    if (!product) {
      toast(`Barcode "${code.trim()}" tidak ditemukan.`, 'warning');
      return;
    }
    const result = addItem(product);
    if (result.ok) {
      toast(`${product.name} ditambahkan ke keranjang.`, 'success');
    } else {
      toast(result.error ?? 'Gagal menambahkan produk.', 'error');
    }
  };

  useBarcodeScanner(addByBarcode);

  const handleBarcodeEnter = () => {
    addByBarcode(barcode);
    setBarcode('');
  };

  const handleAdd = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const result = addItem(product);
    if (!result.ok && result.error) toast(result.error, 'error');
  };

  const activeCategories = categories.filter((c) => c.isActive);

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* LEFT: search + products */}
        <div className="min-w-0 flex-1">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
              placeholder="Cari produk, SKU, atau barcode..."
              aria-label="Cari produk"
            />
            <div className="relative">
              <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleBarcodeEnter();
                }}
                placeholder="Scan / ketik barcode lalu Enter"
                aria-label="Input barcode"
                className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                categoryId === 'all'
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-border bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              Semua
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  categoryId === cat.id
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-border bg-white text-slate-600 hover:bg-slate-50',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => {
              const cat = categories.find((c) => c.id === product.categoryId);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryColor={cat?.color}
                  onClick={(p) => handleAdd(p.id)}
                />
              );
            })}
          </div>

          {filtered.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="Produk tidak ditemukan"
              description="Coba ubah kata kunci pencarian atau filter kategori."
              className="mt-4"
            />
          )}
          {products.length === 0 && (
            <EmptyState
              icon={PackageSearch}
              title="Belum ada produk"
              description="Tambahkan produk terlebih dahulu di halaman Produk."
              className="mt-4"
            />
          )}
        </div>

        {/* RIGHT: cart */}
        <div className="w-full lg:w-[380px] lg:shrink-0 lg:self-start">
          <div className="h-[calc(100vh-160px)] lg:h-[calc(100vh-120px)]">
            <CartPanel
              discount={discount}
              onDiscountChange={setDiscount}
              onCheckout={() => setCheckoutOpen(true)}
            />
          </div>
        </div>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        discount={discount}
        onDiscountChange={setDiscount}
      />
    </div>
  );
}
