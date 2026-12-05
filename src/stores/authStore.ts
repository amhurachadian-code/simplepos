import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Result, User } from '@/types';
import { useDataStore } from '@/stores/dataStore';
import { createSafeStorage } from '@/services/storage';

interface AuthState {
  currentUserId: string | null;
  login: (username: string, password: string) => Result<User>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUserId: null,

      login(username, password) {
        const user = useDataStore
          .getState()
          .users.find((u) => u.username.trim().toLowerCase() === username.trim().toLowerCase());
        if (!user) return { ok: false, error: 'Username tidak ditemukan.' };
        if (!user.isActive) return { ok: false, error: 'Akun pengguna nonaktif.' };
        if (user.password !== password) return { ok: false, error: 'Password salah.' };
        set({ currentUserId: user.id });
        return { ok: true, data: user };
      },

      logout() {
        set({ currentUserId: null });
      },
    }),
    {
      name: 'simplepos:auth',
      version: 1,
      storage: createJSONStorage(() => createSafeStorage()),
    },
  ),
);

/** Pengguna aktif, selalu sinkron dengan dataStore. */
export function useCurrentUser(): User | null {
  const userId = useAuthStore((s) => s.currentUserId);
  return useDataStore((s) => s.users.find((u) => u.id === userId) ?? null);
}
