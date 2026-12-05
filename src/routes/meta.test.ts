import { describe, it, expect } from 'vitest';
import { defaultHomeFor, canAccess } from '@/routes/meta';

describe('defaultHomeFor', () => {
  it('mengarahkan kasir ke POS', () => {
    expect(defaultHomeFor('cashier')).toBe('/pos');
  });
  it('mengarahkan owner dan admin ke dashboard', () => {
    expect(defaultHomeFor('owner')).toBe('/');
    expect(defaultHomeFor('admin')).toBe('/');
  });
});

describe('canAccess', () => {
  it('owner dapat mengakses semua halaman', () => {
    for (const path of ['/', '/pos', '/products', '/categories', '/inventory', '/transactions', '/reports', '/users', '/settings']) {
      expect(canAccess('owner', path)).toBe(true);
    }
  });
  it('admin tidak dapat mengakses halaman Pengguna', () => {
    expect(canAccess('admin', '/users')).toBe(false);
    expect(canAccess('admin', '/products')).toBe(true);
  });
  it('kasir hanya mengakses POS dan Transaksi', () => {
    expect(canAccess('cashier', '/pos')).toBe(true);
    expect(canAccess('cashier', '/transactions')).toBe(true);
    expect(canAccess('cashier', '/products')).toBe(false);
    expect(canAccess('cashier', '/reports')).toBe(false);
  });
  it('tanpa role tidak dapat mengakses apa pun', () => {
    expect(canAccess(undefined, '/')).toBe(false);
  });
});
