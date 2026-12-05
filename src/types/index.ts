export type UserRole = 'owner' | 'admin' | 'cashier';

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  purchasePrice: number | null;
  sellingPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  barcode: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  barcode: string | null;
  price: number;
  quantity: number;
  stock: number;
  unit: string;
}

export type PaymentMethod = 'cash' | 'transfer' | 'qris' | 'debit' | 'ewallet';

export type TransactionStatus = 'completed' | 'cancelled';

export interface TransactionItem {
  id: string;
  transactionId: string;
  productId: string;
  productName: string;
  sku: string | null;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  date: string;
  cashierId: string;
  cashierName: string;
  items: TransactionItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
  status: TransactionStatus;
  cancelReason?: string;
  cancelledAt?: string;
}

export type StockMovementType =
  | 'stock_in'
  | 'stock_out'
  | 'adjustment'
  | 'sales'
  | 'cancellation_return';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  date: string;
  userId: string;
  userName: string;
  notes: string;
}

export interface StoreSettings {
  storeName: string;
  storeLogo: string | null;
  storeAddress: string;
  storePhone: string;
  storeEmail: string;
  receiptFooter: string;
}

export interface TransactionSettings {
  currency: string;
  taxRate: number;
  defaultDiscount: number;
  transactionPrefix: string;
  receiptSize: '58mm' | '80mm';
}

export interface AppearanceSettings {
  lightMode: boolean;
  sidebarCollapsed: boolean;
}

export interface Settings {
  store: StoreSettings;
  transaction: TransactionSettings;
  appearance: AppearanceSettings;
}

export interface CheckoutInput {
  items: CartItem[];
  discount: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  taxRate: number;
  transactionPrefix: string;
}

export interface Result<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

export interface ProductInput {
  sku: string;
  name: string;
  categoryId: string;
  purchasePrice: number | null;
  sellingPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  barcode: string | null;
  image: string | null;
  isActive: boolean;
}

export interface CategoryInput {
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
}

export interface UserInput {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}
