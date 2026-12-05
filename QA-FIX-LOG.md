# QA-FIX-LOG — SimplePOS

Log perbaikan bug hasil audit. Semua perbaikan diverifikasi dengan `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.

| ID | Prioritas | Bug | Penyebab | File diubah | Perbaikan | Test setelah perbaikan | Status |
|---|---|---|---|---|---|---|---|
| BUG-001 | P0 | Role **cashier** terjebak redirect tak berujung di route `/` (aplikasi tidak bisa dipakai kasir) | `RoleRoute` mengarahkan role tanpa akses ke `/` (path yang sama) → loop | `src/routes/meta.tsx`, `src/routes/guards.tsx`, `src/features/auth/LoginPage.tsx` | Tambah `defaultHomeFor()`: kasir → `/pos`, owner/admin → `/`; `RoleRoute` & login memakai arah default | `meta.test.ts` (defaultHomeFor/canAccess) | Fixed |
| BUG-002 | P1 | **Laporan per kategori** selalu "Tanpa Kategori" (semua penjualan tidak terkelompokkan) | `categorySales()` mencari kategori dengan `item.productId` (padahal `TransactionItem` tidak punya categoryId) | `src/utils/reports.ts`, `src/features/reports/ReportsPage.tsx` | Petakan `productId → categoryId → Category` (terima `products`); update pemanggil | `reports.test.ts` (2 test kategori baru) | Fixed |
| BUG-003 | P1 | Field numerik kosong (stok/harga) dapat menghasilkan **NaN** di data | `valueAsNumber` memberi `NaN`; validasi lama lolos untuk NaN | `src/features/products/ProductFormModal.tsx`, `src/stores/dataStore.ts` | Normalisasi via `setValueAs` (kosong/NaN → 0 atau null), schema `.finite()`, validasi `Number.isFinite` di store | `dataStore.test.ts` (anti-NaN/Infinity) | Fixed |
| BUG-004 | P1 | Potensi **transaksi ganda** pada klik ganda checkout | — | (tidak perlu kode; guard `processing` + view sukses sudah benar) | Diverifikasi dengan test integrasi klik 2× → 1 transaksi, stok −1× | `CheckoutModal.test.tsx` | Verified (no bug) |
| BUG-005 | P2 | Pengguna dapat **menghapus/menonaktifkan akun sendiri** | Tidak ada guard akun sendiri | `src/features/users/UsersPage.tsx` | Tolak hapus/nonaktif akun yang sedang login (toast warning) | `authStore.test.ts`, code review | Fixed |
| BUG-006 | P2 | **Diskon keranjang tidak direset** setelah transaksi sukses | State diskon tidak direset saat checkout | `src/features/pos/CheckoutModal.tsx` | Reset diskon ke `defaultDiscount` pengaturan setelah sukses | smoke render | Fixed |
| BUG-007 | P2 | **Snapshot stok di keranjang kedaluwarsa** (stok berubah dari transaksi lain) | Keranjang tersimpan dengan stok lama | `src/features/pos/PosPage.tsx` | Rekonsiliasi kuantitas keranjang terhadap stok saat halaman dibuka | smoke render | Fixed |
| BUG-008 | P2 | Script `npm run lint` ada tapi **ESLint tidak terpasang** (script gagal) | package.json menyebut lint tapi dep belum ada | `package.json`, `eslint.config.js` | Pasang ESLint 9 + typescript-eslint + react-hooks (flat config) | `npm run lint` ✅ 0 error | Fixed |
| BUG-009 | P2 | **react-router v6 runtime** punya advisory High dan v6 tidak lagi dipatch | Versi major lama | `package.json` | Upgrade `react-router-dom` v6 → v7 (API yang dipakai tetap kompatibel) | typecheck ✅, 70 test ✅, build ✅ | Fixed |
| BUG-010 | P3 | **Penyesuaian stok** dengan field kosong otomatis menjadi 0 | `Number('')` = 0 dianggap valid | `src/features/inventory/StockAdjustModal.tsx` | Wajib isi stok baru sebelum menyimpan | code review | Fixed |
| BUG-011 | P3 | **Penambahan via penyesuaian** tercatat jenis `stock_in`, bukan `adjustment` | `adjustStock` memilih type berdasarkan arah | `src/stores/dataStore.ts` | Selalu catat `adjustment` untuk aksi penyesuaian | `dataStore.test.ts` | Fixed |

## Ringkasan

- Total bug ditemukan: **10** (1 P0, 2 P1, 5 P2, 2 P3) + 1 potensi yang diverifikasi tanpa cacat (BUG-004).
- Diperbaiki: **10/10**.
- Tidak ada bug yang dibiarkan terbuka.
