// @vitest-environment jsdom
import { beforeEach, afterEach, describe, it, expect } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { CheckoutModal } from '@/features/pos/CheckoutModal';
import { useDataStore } from '@/stores/dataStore';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import type { CartItem } from '@/types';

const CART_ITEM: CartItem = {
  productId: 'PRD001',
  name: 'Air Mineral 600ml',
  sku: 'SKU001',
  barcode: '899000001001',
  price: 4000,
  quantity: 2,
  stock: 120,
  unit: 'botol',
};

function stockOf(id: string): number {
  return useDataStore.getState().products.find((p) => p.id === id)?.stock ?? -1;
}

beforeEach(() => {
  useDataStore.getState().resetData();
  useCartStore.setState({ items: [] });
  useAuthStore.getState().logout();
});

afterEach(() => cleanup());

function renderModal() {
  render(
    <CheckoutModal open onClose={() => {}} discount={0} onDiscountChange={() => {}} />,
  );
}

describe('CheckoutModal', () => {
  it('mencegah transaksi ganda saat tombol diklik dua kali dan mengosongkan keranjang', () => {
    useCartStore.setState({ items: [CART_ITEM] });
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: /20\.000/ }));
    const confirm = screen.getByRole('button', { name: /konfirmasi pembayaran/i });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(useDataStore.getState().transactions).toHaveLength(1);
    expect(stockOf('PRD001')).toBe(118);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useDataStore.getState().transactions[0].total).toBe(8000);
    expect(useDataStore.getState().transactions[0].change).toBe(12000);
  });

  it('menolak pembayaran tunai kurang dari total dengan pesan jelas', () => {
    useCartStore.setState({ items: [CART_ITEM] });
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: /konfirmasi pembayaran/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/kurang dari total/i);
    expect(useDataStore.getState().transactions).toHaveLength(0);
    expect(stockOf('PRD001')).toBe(120);
  });

  it('tidak membuat transaksi ketika keranjang kosong', () => {
    useCartStore.setState({ items: [] });
    renderModal();
    const confirm = screen.getByRole('button', { name: /konfirmasi pembayaran/i }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
  });
});
