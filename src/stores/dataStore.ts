import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Category,
  CategoryInput,
  CheckoutInput,
  Product,
  ProductInput,
  Result,
  StockMovement,
  StockMovementType,
  Transaction,
  TransactionItem,
  User,
  UserInput,
  UserRole,
} from '@/types';
import { MOCK_PRODUCTS } from '@/mock-data/products';
import { MOCK_CATEGORIES } from '@/mock-data/categories';
import { MOCK_USERS } from '@/mock-data/users';
import { createSafeStorage } from '@/services/storage';
import {
  calcCartSubtotal,
  calcChange,
  calcDiscount,
  calcTax,
  calcTotal,
} from '@/utils/calc';
import { generateId } from '@/utils/id';

export interface DataState {
  products: Product[];
  categories: Category[];
  transactions: Transaction[];
  stockMovements: StockMovement[];
  users: User[];

  addProduct: (data: ProductInput) => Result<Product>;
  updateProduct: (id: string, data: ProductInput) => Result<Product>;
  deleteProduct: (id: string) => Result;
  toggleProductActive: (id: string) => Result;

  addCategory: (data: CategoryInput) => Result<Category>;
  updateCategory: (id: string, data: CategoryInput) => Result<Category>;
  deleteCategory: (id: string) => Result;
  toggleCategoryActive: (id: string) => Result;

  stockIn: (
    productId: string,
    quantity: number,
    user: { id: string; name: string },
    notes: string,
  ) => Result;
  stockOut: (
    productId: string,
    quantity: number,
    user: { id: string; name: string },
    notes: string,
  ) => Result;
  adjustStock: (
    productId: string,
    newStock: number,
    user: { id: string; name: string },
    notes: string,
  ) => Result;

  checkout: (
    input: CheckoutInput,
    cashier: { id: string; name: string },
  ) => Result<Transaction>;
  cancelTransaction: (
    id: string,
    reason: string,
    user: { id: string; name: string },
  ) => Result;

  addUser: (data: UserInput) => Result<User>;
  updateUser: (id: string, data: UserInput) => Result<User>;
  deleteUser: (id: string) => Result;
  toggleUserActive: (id: string) => Result;

  resetData: () => void;
}

function buildMovement(
  product: Product,
  type: StockMovementType,
  quantity: number,
  previousStock: number,
  newStock: number,
  user: { id: string; name: string },
  notes: string,
): StockMovement {
  return {
    id: generateId('MOV'),
    productId: product.id,
    productName: product.name,
    type,
    quantity,
    previousStock,
    newStock,
    date: new Date().toISOString(),
    userId: user.id,
    userName: user.name,
    notes,
  };
}

function validateProductInput(
  data: ProductInput,
  products: Product[],
  excludeId?: string,
): string | null {
  if (!data.name.trim()) return 'Nama produk wajib diisi.';
  if (!data.sku.trim()) return 'SKU wajib diisi.';
  const dupe = products.find(
    (p) => p.sku.trim().toLowerCase() === data.sku.trim().toLowerCase() && p.id !== excludeId,
  );
  if (dupe) return 'SKU sudah digunakan produk lain.';
  if (data.sellingPrice <= 0 || !Number.isFinite(data.sellingPrice))
    return 'Harga jual harus lebih dari nol.';
  if (data.stock < 0 || !Number.isFinite(data.stock)) return 'Stok tidak boleh negatif.';
  if (!data.categoryId) return 'Kategori wajib dipilih.';
  if (!data.unit.trim()) return 'Satuan wajib diisi.';
  if (data.minStock < 0 || !Number.isFinite(data.minStock))
    return 'Stok minimum tidak boleh negatif.';
  if (data.purchasePrice !== null && (data.purchasePrice < 0 || !Number.isFinite(data.purchasePrice)))
    return 'Harga beli tidak boleh negatif.';
  return null;
}

function isValidDataState(s: unknown): boolean {
  if (!s || typeof s !== 'object') return false;
  const d = s as Record<string, unknown>;
  return (
    Array.isArray(d.products) &&
    Array.isArray(d.categories) &&
    Array.isArray(d.transactions) &&
    Array.isArray(d.stockMovements) &&
    Array.isArray(d.users)
  );
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      products: MOCK_PRODUCTS,
      categories: MOCK_CATEGORIES,
      transactions: [],
      stockMovements: [],
      users: MOCK_USERS,

      addProduct(data) {
        const error = validateProductInput(data, get().products);
        if (error) return { ok: false, error };
        const now = new Date().toISOString();
        const product: Product = {
          id: generateId('PRD'),
          ...data,
          sku: data.sku.trim(),
          name: data.name.trim(),
          unit: data.unit.trim(),
          barcode: data.barcode?.trim() || null,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ products: [product, ...s.products] }));
        return { ok: true, data: product };
      },

      updateProduct(id, data) {
        const error = validateProductInput(data, get().products, id);
        if (error) return { ok: false, error };
        const existing = get().products.find((p) => p.id === id);
        if (!existing) return { ok: false, error: 'Produk tidak ditemukan.' };
        const updated: Product = {
          ...existing,
          ...data,
          sku: data.sku.trim(),
          name: data.name.trim(),
          unit: data.unit.trim(),
          barcode: data.barcode?.trim() || null,
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? updated : p)),
        }));
        return { ok: true, data: updated };
      },

      deleteProduct(id) {
        const exists = get().products.find((p) => p.id === id);
        if (!exists) return { ok: false, error: 'Produk tidak ditemukan.' };
        set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
        return { ok: true };
      },

      toggleProductActive(id) {
        const product = get().products.find((p) => p.id === id);
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' };
        set((s) => ({
          products: s.products.map((p) =>
            p.id === id
              ? { ...p, isActive: !p.isActive, updatedAt: new Date().toISOString() }
              : p,
          ),
        }));
        return { ok: true };
      },

      addCategory(data) {
        if (!data.name.trim()) return { ok: false, error: 'Nama kategori wajib diisi.' };
        const dupe = get().categories.find(
          (c) => c.name.trim().toLowerCase() === data.name.trim().toLowerCase(),
        );
        if (dupe) return { ok: false, error: 'Nama kategori sudah ada.' };
        const category: Category = {
          id: generateId('CAT'),
          name: data.name.trim(),
          description: data.description.trim(),
          icon: data.icon || 'tag',
          color: data.color || '#2563EB',
          isActive: data.isActive,
        };
        set((s) => ({ categories: [...s.categories, category] }));
        return { ok: true, data: category };
      },

      updateCategory(id, data) {
        if (!data.name.trim()) return { ok: false, error: 'Nama kategori wajib diisi.' };
        const existing = get().categories.find((c) => c.id === id);
        if (!existing) return { ok: false, error: 'Kategori tidak ditemukan.' };
        const dupe = get().categories.find(
          (c) =>
            c.name.trim().toLowerCase() === data.name.trim().toLowerCase() && c.id !== id,
        );
        if (dupe) return { ok: false, error: 'Nama kategori sudah ada.' };
        const updated: Category = {
          ...existing,
          name: data.name.trim(),
          description: data.description.trim(),
          icon: data.icon || existing.icon,
          color: data.color || existing.color,
          isActive: data.isActive,
        };
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? updated : c)),
        }));
        return { ok: true, data: updated };
      },

      deleteCategory(id) {
        const used = get().products.some((p) => p.categoryId === id);
        if (used)
          return {
            ok: false,
            error: 'Kategori masih digunakan oleh produk. Nonaktifkan atau pindahkan produk terlebih dahulu.',
          };
        set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
        return { ok: true };
      },

      toggleCategoryActive(id) {
        const existing = get().categories.find((c) => c.id === id);
        if (!existing) return { ok: false, error: 'Kategori tidak ditemukan.' };
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, isActive: !c.isActive } : c,
          ),
        }));
        return { ok: true };
      },

      stockIn(productId, quantity, user, notes) {
        const product = get().products.find((p) => p.id === productId);
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' };
        if (!Number.isInteger(quantity) || quantity <= 0)
          return { ok: false, error: 'Kuantitas harus bilangan bulat positif.' };
        const previousStock = product.stock;
        const newStock = previousStock + quantity;
        const movement = buildMovement(
          { ...product, stock: newStock },
          'stock_in',
          quantity,
          previousStock,
          newStock,
          user,
          notes || 'Stok masuk manual',
        );
        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId ? { ...p, stock: newStock, updatedAt: new Date().toISOString() } : p,
          ),
          stockMovements: [movement, ...s.stockMovements],
        }));
        return { ok: true };
      },

      stockOut(productId, quantity, user, notes) {
        const product = get().products.find((p) => p.id === productId);
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' };
        if (!Number.isInteger(quantity) || quantity <= 0)
          return { ok: false, error: 'Kuantitas harus bilangan bulat positif.' };
        if (quantity > product.stock)
          return { ok: false, error: 'Stok tidak mencukupi.' };
        const previousStock = product.stock;
        const newStock = previousStock - quantity;
        const movement = buildMovement(
          { ...product, stock: newStock },
          'stock_out',
          quantity,
          previousStock,
          newStock,
          user,
          notes || 'Stok keluar manual',
        );
        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId ? { ...p, stock: newStock, updatedAt: new Date().toISOString() } : p,
          ),
          stockMovements: [movement, ...s.stockMovements],
        }));
        return { ok: true };
      },

      adjustStock(productId, newStock, user, notes) {
        const product = get().products.find((p) => p.id === productId);
        if (!product) return { ok: false, error: 'Produk tidak ditemukan.' };
        if (!Number.isInteger(newStock) || newStock < 0)
          return { ok: false, error: 'Stok baru harus bilangan bulat non-negatif.' };
        const previousStock = product.stock;
        if (newStock === previousStock)
          return { ok: false, error: 'Stok baru sama dengan stok saat ini.' };
        const quantity = Math.abs(newStock - previousStock);
        const movement = buildMovement(
          { ...product, stock: newStock },
          'adjustment',
          quantity,
          previousStock,
          newStock,
          user,
          notes || 'Penyesuaian stok',
        );
        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId ? { ...p, stock: newStock, updatedAt: new Date().toISOString() } : p,
          ),
          stockMovements: [movement, ...s.stockMovements],
        }));
        return { ok: true };
      },

      checkout(input, cashier) {
        if (input.items.length === 0)
          return { ok: false, error: 'Keranjang masih kosong.' };
        const products = get().products;
        for (const item of input.items) {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return { ok: false, error: `Produk ${item.name} tidak ditemukan.` };
          if (!product.isActive)
            return { ok: false, error: `Produk ${product.name} nonaktif dan tidak dapat dijual.` };
          if (item.quantity < 1)
            return { ok: false, error: `Kuantitas ${product.name} minimal 1.` };
          if (item.quantity > product.stock)
            return { ok: false, error: `Stok ${product.name} tidak mencukupi.` };
        }
        const subtotal = calcCartSubtotal(input.items);
        const discount = calcDiscount(subtotal, input.discount);
        const tax = calcTax(subtotal, discount, input.taxRate);
        const total = calcTotal(subtotal, discount, tax);
        if (input.paymentMethod === 'cash' && input.amountPaid < total)
          return { ok: false, error: 'Pembayaran tunai kurang dari total tagihan.' };
        const change = calcChange(input.amountPaid, total);
        const transactionId = generateId(input.transactionPrefix);
        const items: TransactionItem[] = input.items.map((item) => ({
          id: generateId('ITEM'),
          transactionId,
          productId: item.productId,
          productName: item.name,
          sku: item.sku || null,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        }));
        const transaction: Transaction = {
          id: transactionId,
          date: new Date().toISOString(),
          cashierId: cashier.id,
          cashierName: cashier.name,
          items,
          subtotal,
          discount,
          tax,
          total,
          paymentMethod: input.paymentMethod,
          amountPaid: input.amountPaid,
          change,
          status: 'completed',
        };
        const movements: StockMovement[] = items.map((item) => {
          const product = products.find((p) => p.id === item.productId)!;
          const previousStock = product.stock;
          const newStock = previousStock - item.quantity;
          return buildMovement(
            { ...product, stock: newStock },
            'sales',
            item.quantity,
            previousStock,
            newStock,
            cashier,
            `Penjualan ${transactionId}`,
          );
        });
        set((s) => ({
          products: s.products.map((p) => {
            const sold = items.find((i) => i.productId === p.id);
            return sold
              ? { ...p, stock: p.stock - sold.quantity, updatedAt: new Date().toISOString() }
              : p;
          }),
          transactions: [transaction, ...s.transactions],
          stockMovements: [...movements, ...s.stockMovements],
        }));
        return { ok: true, data: transaction };
      },

      cancelTransaction(id, reason, user) {
        if (!reason.trim()) return { ok: false, error: 'Alasan pembatalan wajib diisi.' };
        const transaction = get().transactions.find((t) => t.id === id);
        if (!transaction) return { ok: false, error: 'Transaksi tidak ditemukan.' };
        if (transaction.status === 'cancelled')
          return { ok: false, error: 'Transaksi sudah dibatalkan.' };
        const movements: StockMovement[] = transaction.items.map((item) => {
          const product = get().products.find((p) => p.id === item.productId);
          const previousStock = product?.stock ?? 0;
          const newStock = previousStock + item.quantity;
          return {
            id: generateId('MOV'),
            productId: item.productId,
            productName: item.productName,
            type: 'cancellation_return',
            quantity: item.quantity,
            previousStock,
            newStock,
            date: new Date().toISOString(),
            userId: user.id,
            userName: user.name,
            notes: `Pembatalan ${transaction.id}`,
          };
        });
        set((s) => ({
          products: s.products.map((p) => {
            const item = transaction.items.find((i) => i.productId === p.id);
            return item
              ? { ...p, stock: p.stock + item.quantity, updatedAt: new Date().toISOString() }
              : p;
          }),
          transactions: s.transactions.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: 'cancelled',
                  cancelReason: reason.trim(),
                  cancelledAt: new Date().toISOString(),
                }
              : t,
          ),
          stockMovements: [...movements, ...s.stockMovements],
        }));
        return { ok: true };
      },

      addUser(data) {
        if (!data.name.trim()) return { ok: false, error: 'Nama wajib diisi.' };
        if (!data.username.trim()) return { ok: false, error: 'Username wajib diisi.' };
        if (!data.password) return { ok: false, error: 'Password wajib diisi.' };
        const dupe = get().users.find(
          (u) => u.username.trim().toLowerCase() === data.username.trim().toLowerCase(),
        );
        if (dupe) return { ok: false, error: 'Username sudah digunakan.' };
        const user: User = {
          id: generateId('USR'),
          name: data.name.trim(),
          username: data.username.trim(),
          password: data.password,
          role: data.role as UserRole,
          isActive: data.isActive,
        };
        set((s) => ({ users: [...s.users, user] }));
        return { ok: true, data: user };
      },

      updateUser(id, data) {
        if (!data.name.trim()) return { ok: false, error: 'Nama wajib diisi.' };
        if (!data.username.trim()) return { ok: false, error: 'Username wajib diisi.' };
        const existing = get().users.find((u) => u.id === id);
        if (!existing) return { ok: false, error: 'Pengguna tidak ditemukan.' };
        const dupe = get().users.find(
          (u) =>
            u.username.trim().toLowerCase() === data.username.trim().toLowerCase() &&
            u.id !== id,
        );
        if (dupe) return { ok: false, error: 'Username sudah digunakan.' };
        const updated: User = {
          ...existing,
          name: data.name.trim(),
          username: data.username.trim(),
          password: data.password || existing.password,
          role: data.role as UserRole,
          isActive: data.isActive,
        };
        set((s) => ({ users: s.users.map((u) => (u.id === id ? updated : u)) }));
        return { ok: true, data: updated };
      },

      deleteUser(id) {
        const existing = get().users.find((u) => u.id === id);
        if (!existing) return { ok: false, error: 'Pengguna tidak ditemukan.' };
        if (get().users.length <= 1)
          return { ok: false, error: 'Minimal satu pengguna harus tersisa.' };
        set((s) => ({ users: s.users.filter((u) => u.id !== id) }));
        return { ok: true };
      },

      toggleUserActive(id) {
        const existing = get().users.find((u) => u.id === id);
        if (!existing) return { ok: false, error: 'Pengguna tidak ditemukan.' };
        if (existing.isActive && get().users.filter((u) => u.isActive).length <= 1)
          return { ok: false, error: 'Minimal satu pengguna aktif harus tersisa.' };
        set((s) => ({
          users: s.users.map((u) =>
            u.id === id ? { ...u, isActive: !u.isActive } : u,
          ),
        }));
        return { ok: true };
      },

      resetData() {
        set({
          products: MOCK_PRODUCTS,
          categories: MOCK_CATEGORIES,
          transactions: [],
          stockMovements: [],
          users: MOCK_USERS,
        });
      },
    }),
    {
      name: 'simplepos:data',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
      merge: (persisted, current) => {
        if (isValidDataState(persisted)) {
          return { ...current, ...(persisted as Partial<DataState>) };
        }
        return current;
      },
      partialize: (state) => ({
        products: state.products,
        categories: state.categories,
        transactions: state.transactions,
        stockMovements: state.stockMovements,
        users: state.users,
      }),
    },
  ),
);
