/**
 * Lapisan storage aman untuk localStorage.
 * Menangani data kosong, rusak, atau tidak valid dengan fallback yang aman.
 */

interface StateStorage {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
}

export function createSafeStorage(): StateStorage {
  return {
    getItem(name) {
      try {
        const raw = localStorage.getItem(name);
        if (raw === null) return null;
        JSON.parse(raw);
        return raw;
      } catch {
        try {
          localStorage.removeItem(name);
        } catch {
          /* ignore */
        }
        return null;
      }
    },
    setItem(name, value) {
      try {
        localStorage.setItem(name, value);
      } catch {
        /* ignore */
      }
    },
    removeItem(name) {
      try {
        localStorage.removeItem(name);
      } catch {
        /* ignore */
      }
    },
  };
}
