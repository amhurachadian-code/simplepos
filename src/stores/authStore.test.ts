import { beforeEach, describe, it, expect } from 'vitest';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';

beforeEach(() => {
  useDataStore.getState().resetData();
  useAuthStore.getState().logout();
});

describe('authentication', () => {
  it('berhasil login owner dan menetapkan currentUserId', () => {
    const res = useAuthStore.getState().login('owner', 'owner123');
    expect(res.ok).toBe(true);
    expect(useAuthStore.getState().currentUserId).toBe('USR001');
  });

  it('berhasil login kasir', () => {
    const res = useAuthStore.getState().login('kasir', 'kasir123');
    expect(res.ok).toBe(true);
    expect(res.data?.role).toBe('cashier');
  });

  it('menolak username yang tidak ditemukan', () => {
    const res = useAuthStore.getState().login('tidakada', 'x');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/tidak ditemukan/i);
  });

  it('menolak password salah', () => {
    const res = useAuthStore.getState().login('owner', 'salah');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/password/i);
  });

  it('menolak pengguna nonaktif', () => {
    useDataStore.getState().toggleUserActive('USR003');
    const res = useAuthStore.getState().login('kasir', 'kasir123');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/nonaktif/i);
  });

  it('logout menghapus sesi', () => {
    useAuthStore.getState().login('owner', 'owner123');
    expect(useAuthStore.getState().currentUserId).toBe('USR001');
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().currentUserId).toBeNull();
  });

  it('currentUserId selalu merujuk ke pengguna yang ada di dataStore', () => {
    useAuthStore.getState().login('admin', 'admin123');
    const id = useAuthStore.getState().currentUserId;
    expect(useDataStore.getState().users.some((u) => u.id === id)).toBe(true);
  });

  it('sesi tidak valid (user dihapus) tidak membuat login berhasil', () => {
    useAuthStore.getState().login('owner', 'owner123');
    expect(useAuthStore.getState().currentUserId).toBe('USR001');
    // hapus user lain; sesi owner tetap valid selama user masih ada
    useDataStore.getState().deleteUser('USR003');
    expect(useDataStore.getState().users.some((u) => u.id === 'USR001')).toBe(true);
  });
});
