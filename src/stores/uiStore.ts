import { create } from 'zustand';
import { generateId } from '@/utils/id';
import type { Transaction } from '@/types';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface UiState {
  toasts: Toast[];
  printTransaction: Transaction | null;
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
  setPrintTransaction: (transaction: Transaction | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  printTransaction: null,
  addToast(message, type = 'info') {
    const id = generateId('TOAST');
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },
  removeToast(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
  setPrintTransaction(transaction) {
    set({ printTransaction: transaction });
  },
}));

export function toast(message: string, type: ToastType = 'info') {
  useUiStore.getState().addToast(message, type);
}

/** Cetak struk: tampilkan di print-root lalu panggil dialog cetak browser. */
export function doPrint(transaction: Transaction) {
  useUiStore.getState().setPrintTransaction(transaction);
  setTimeout(() => {
    window.print();
  }, 60);
}
