import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Product, Result } from '@/types';
import { useDataStore } from '@/stores/dataStore';
import { createSafeStorage } from '@/services/storage';

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => Result;
  updateQuantity: (productId: string, quantity: number) => Result;
  removeItem: (productId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem(product) {
        if (!product.isActive)
          return { ok: false, error: `${product.name} nonaktif dan tidak dapat dijual.` };
        if (product.stock <= 0)
          return { ok: false, error: `${product.name} stok habis.` };
        const existing = get().items.find((i) => i.productId === product.id);
        if (existing) {
          if (existing.quantity >= product.stock)
            return { ok: false, error: `Stok ${product.name} hanya tersisa ${product.stock}.` };
          set((s) => ({
            items: s.items.map((i) =>
              i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i,
            ),
          }));
          return { ok: true };
        }
        const item: CartItem = {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          barcode: product.barcode,
          price: product.sellingPrice,
          quantity: 1,
          stock: product.stock,
          unit: product.unit,
        };
        set((s) => ({ items: [...s.items, item] }));
        return { ok: true };
      },

      updateQuantity(productId, quantity) {
        if (!Number.isInteger(quantity) || quantity < 1)
          return { ok: false, error: 'Kuantitas minimal 1.' };
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return { ok: false, error: 'Item tidak ditemukan.' };
        const latest = useDataStore.getState().products.find((p) => p.id === productId);
        const maxStock = latest ? latest.stock : item.stock;
        if (quantity > maxStock)
          return { ok: false, error: `Stok ${item.name} hanya tersisa ${maxStock}.` };
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i,
          ),
        }));
        return { ok: true };
      },

      removeItem(productId) {
        set((s) => ({ items: s.items.filter((i) => i.productId !== productId) }));
      },

      clear() {
        set({ items: [] });
      },
    }),
    {
      name: 'simplepos:cart',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
    },
  ),
);
