import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  AppearanceSettings,
  Result,
  Settings,
  StoreSettings,
  TransactionSettings,
} from '@/types';
import { MOCK_SETTINGS } from '@/mock-data/settings';
import { createSafeStorage } from '@/services/storage';

interface SettingsState {
  settings: Settings;
  updateStore: (data: Partial<StoreSettings>) => Result;
  updateTransaction: (data: Partial<TransactionSettings>) => Result;
  updateAppearance: (data: Partial<AppearanceSettings>) => Result;
  toggleSidebar: () => void;
  resetSettings: () => void;
}

function isSettingsShape(s: unknown): s is Settings {
  if (!s || typeof s !== 'object') return false;
  const d = s as Record<string, unknown>;
  return (
    typeof d.store === 'object' &&
    typeof d.transaction === 'object' &&
    typeof d.appearance === 'object'
  );
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: MOCK_SETTINGS,

      updateStore(data) {
        const current = get().settings.store;
        const updated = { ...current, ...data };
        set((s) => ({ settings: { ...s.settings, store: updated } }));
        return { ok: true };
      },

      updateTransaction(data) {
        const current = get().settings.transaction;
        const updated = { ...current, ...data };
        if (updated.taxRate < 0) return { ok: false, error: 'Pajak tidak boleh negatif.' };
        if (updated.defaultDiscount < 0)
          return { ok: false, error: 'Diskon default tidak boleh negatif.' };
        set((s) => ({ settings: { ...s.settings, transaction: updated } }));
        return { ok: true };
      },

      updateAppearance(data) {
        const current = get().settings.appearance;
        const updated = { ...current, ...data };
        set((s) => ({ settings: { ...s.settings, appearance: updated } }));
        return { ok: true };
      },

      toggleSidebar() {
        set((s) => ({
          settings: {
            ...s.settings,
            appearance: {
              ...s.settings.appearance,
              sidebarCollapsed: !s.settings.appearance.sidebarCollapsed,
            },
          },
        }));
      },

      resetSettings() {
        set({ settings: MOCK_SETTINGS });
      },
    }),
    {
      name: 'simplepos:settings',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
      merge: (persisted, current) => {
        if (isSettingsShape(persisted)) {
          return {
            ...current,
            settings: {
              store: { ...current.settings.store, ...persisted.store },
              transaction: {
                ...current.settings.transaction,
                ...persisted.transaction,
              },
              appearance: {
                ...current.settings.appearance,
                ...persisted.appearance,
              },
            },
          };
        }
        return current;
      },
    },
  ),
);
