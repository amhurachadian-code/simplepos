import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  ShoppingCart,
  Tags,
  Users,
} from 'lucide-react';
import type { UserRole } from '@/types';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'admin'] },
  { path: '/pos', label: 'Kasir / POS', icon: ShoppingCart, roles: ['owner', 'admin', 'cashier'] },
  { path: '/products', label: 'Produk', icon: Package, roles: ['owner', 'admin'] },
  { path: '/categories', label: 'Kategori', icon: Tags, roles: ['owner', 'admin'] },
  { path: '/inventory', label: 'Stok Barang', icon: Boxes, roles: ['owner', 'admin'] },
  { path: '/transactions', label: 'Transaksi', icon: ReceiptText, roles: ['owner', 'admin', 'cashier'] },
  { path: '/reports', label: 'Laporan', icon: BarChart3, roles: ['owner', 'admin'] },
  { path: '/users', label: 'Pengguna', icon: Users, roles: ['owner'] },
  { path: '/settings', label: 'Pengaturan', icon: Settings, roles: ['owner', 'admin'] },
];

export function canAccess(role: UserRole | undefined, path: string): boolean {
  if (!role) return false;
  const item = NAV_ITEMS.find((n) => n.path === path);
  if (!item) return true;
  return item.roles.includes(role);
}

/** Halaman default setelah login / saat role tidak punya akses ke route tertentu. */
export function defaultHomeFor(role: UserRole): string {
  return role === 'cashier' ? '/pos' : '/';
}
