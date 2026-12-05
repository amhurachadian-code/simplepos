// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { useDataStore } from '@/stores/dataStore';
import { useCartStore } from '@/stores/cartStore';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PosPage } from '@/features/pos/PosPage';
import { ProductsPage } from '@/features/products/ProductsPage';
import { CategoriesPage } from '@/features/categories/CategoriesPage';
import { InventoryPage } from '@/features/inventory/InventoryPage';
import { TransactionsPage } from '@/features/transactions/TransactionsPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

beforeEach(() => {
  useDataStore.getState().resetData();
  useCartStore.getState().clear();
});

function renderPage(node: React.ReactNode) {
  return renderToString(<MemoryRouter>{node}</MemoryRouter>);
}

describe('smoke render semua halaman', () => {
  it('merender halaman Login', () => {
    expect(() => renderPage(<LoginPage />)).not.toThrow();
  });
  it('merender halaman Dashboard', () => {
    expect(() => renderPage(<DashboardPage />)).not.toThrow();
  });
  it('merender halaman POS', () => {
    expect(() => renderPage(<PosPage />)).not.toThrow();
  });
  it('merender halaman Produk', () => {
    expect(() => renderPage(<ProductsPage />)).not.toThrow();
  });
  it('merender halaman Kategori', () => {
    expect(() => renderPage(<CategoriesPage />)).not.toThrow();
  });
  it('merender halaman Stok Barang', () => {
    expect(() => renderPage(<InventoryPage />)).not.toThrow();
  });
  it('merender halaman Transaksi', () => {
    expect(() => renderPage(<TransactionsPage />)).not.toThrow();
  });
  it('merender halaman Laporan', () => {
    expect(() => renderPage(<ReportsPage />)).not.toThrow();
  });
  it('merender halaman Pengguna', () => {
    expect(() => renderPage(<UsersPage />)).not.toThrow();
  });
  it('merender halaman Pengaturan', () => {
    expect(() => renderPage(<SettingsPage />)).not.toThrow();
  });
});
