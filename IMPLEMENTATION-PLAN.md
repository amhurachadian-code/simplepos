# IMPLEMENTATION-PLAN — SimplePOS MVP

Dokumen ini memetakan requirement PRD ke implementasi, mencatat status, keputusan teknis, hasil pengujian, dan risiko.
Dibuat: 2026-12-04. Baca dokumen ini di awal setiap sesi.

## Status Ringkas

| Area | Status |
|---|---|
| Tahap 1 — Fondasi (Vite + TS + Tailwind + routing + layout + UI kit) | Done |
| Tahap 2 — Data & state (types, mock data, stores, localStorage) | Done |
| Tahap 3 — Halaman (Dashboard, POS, Produk, Kategori, Stok, Transaksi, Laporan, Pengguna, Pengaturan) | Done |
| Tahap 4 — Alur POS end-to-end | Done |
| Tahap 5 — Fitur manajemen (CRUD, stok, batal, laporan, export) | Done |
| Tahap 6 — Barcode & cetak struk | Done |
| Tahap 7 — QA & penyelesaian | Done |

## Pemetaan Requirement PRD

| Requirement | Status | File utama |
|---|---|---|
| 5.1 Dashboard (statistik, grafik, terbaru, terlaris, stok menipis) | Done | `src/features/dashboard/DashboardPage.tsx`, `src/components/shared/SalesChart.tsx` |
| 5.2 POS / Kasir (cari, barcode, filter kategori, grid, keranjang) | Done | `src/features/pos/PosPage.tsx`, `CartPanel.tsx`, `ProductCard.tsx` |
| 5.3 Checkout & Pembayaran (metode, validasi, kembalian, anti double submit) | Done | `src/features/pos/CheckoutModal.tsx`, `src/utils/calc.ts` |
| 5.4 Receipt / Thermal Print (preview, cetak, 58mm & 80mm) | Done | `src/components/shared/Receipt.tsx`, `PrintPortal.tsx`, `src/index.css` |
| 5.5 Product Management (CRUD, cari, filter, upload gambar, status) | Done | `src/features/products/ProductsPage.tsx`, `ProductFormModal.tsx` |
| 5.6 Category Management (CRUD, ikon, warna, jumlah produk) | Done | `src/features/categories/CategoriesPage.tsx`, `CategoryFormModal.tsx` |
| 5.7 Inventory Management (stok masuk/keluar/sesuaikan, riwayat) | Done | `src/features/inventory/InventoryPage.tsx`, `StockAdjustModal.tsx` |
| 5.8 Transaction History (cari, filter, detail, cetak, batal + alasan) | Done | `src/features/transactions/TransactionsPage.tsx`, `TransactionDetailModal.tsx` |
| 5.9 Sales Report (ringkasan, grafik, per produk/kategori/metode, export) | Done | `src/features/reports/ReportsPage.tsx`, `src/utils/export.ts` |
| 5.10 User Management (CRUD, role, aktivasi, login/logout simulasi) | Done | `src/features/users/UsersPage.tsx`, `UserFormModal.tsx`, `src/features/auth/LoginPage.tsx` |
| 5.11 Application Settings (toko, transaksi, tampilan, reset demo) | Done | `src/features/settings/SettingsPage.tsx` |
| 10. Barcode Scanner (input keyboard, fokus mudah, notif tidak ditemukan) | Done | `src/hooks/useBarcodeScanner.ts`, `src/features/pos/PosPage.tsx` |
| 6.4 Reusable components | Done | `src/components/ui/*` (Button, Input, Select, SearchInput, Modal, ConfirmDialog, Toast, DataTable, Pagination, StatCard, Badge, StatusBadge, EmptyState, LoadingState, ErrorState, Switch) |
| 7.1 Zustand stores | Done | `src/stores/dataStore.ts`, `cartStore.ts`, `authStore.ts`, `settingsStore.ts`, `uiStore.ts` |
| 7.2 Persistence localStorage + reset demo | Done | `src/services/storage.ts`, store persist, `SettingsPage` (reset) |
| 11 NFR (format id-ID, IDR, date dd MMM yyyy, desktop 1366×768) | Done | `src/utils/money.ts`, `src/utils/format.ts`, layout |
| 12 Testing (TC01–TC18 inti) | Done | `src/**/*.test.ts`, `src/smoke.test.tsx` |
| Definition of Done | Done (lihat hasil verifikasi) | — |

## Keputusan Teknis & Asumsi

1. **Satu sumber kebenaran** untuk stok, transaksi, dan stok movement ada di `dataStore` (Zustand + persist `simplepos:data`). `checkout` dan `cancelTransaction` bersifat atomik: mengubah stok **tepat satu kali** sambil mencatat stock movement. Ini memenuhi AGENTS.md §7 dan menghindari desinkronisasi antar store.
2. Store PRD (`productStore`, `categoryStore`, `inventoryStore`, `transactionStore`) diimplementasikan sebagai satu `dataStore` terpadu untuk menjamin konsistensi transaksi; `cartStore`, `authStore`, `settingsStore`, `uiStore` tetap terpisah. (Keputusan arsitektur terdokumentasi.)
3. Semua nominal disimpan **integer Rupiah**; perhitungan di `utils/calc.ts` memakai pembulatan `Math.round`, tanpa floating-point untuk uang.
4. Autentikasi & role adalah **simulasi frontend** (bukan security boundary). Password demo disimpan di mock data untuk keperluan demo saja.
5. Export **Excel** memakai format HTML `.xls` dan **PDF** membuka jendela cetak browser (keduanya kemampuan frontend).
6. Cetak struk memakai portal `.print-root` di luar `#app-shell`; print CSS menyembunyikan sidebar/header/tombol dan menampilkan hanya struk (58mm/80mm).
7. Lint (ESLint) dikonfigurasi pada QA pass (ESLint 9 + typescript-eslint + react-hooks); `npm run lint` hijau.
8. Recharts dimuat lazy (`React.lazy`) agar bundle awal ringan; Dashboard & Laporan memuat chunk chart terpisah.
9. `react-router-dom` di-upgrade v6 → v7 pada QA pass untuk menutup advisory keamanan runtime (verifikasi typecheck/test/build).

## Hasil Pengujian (aktual, dijalankan)

| Perintah | Hasil |
|---|---|
| `npm run typecheck` (`tsc -b --noEmit`) | ✅ Lulus, 0 error |
| `npm run lint` (ESLint 9, flat config) | ✅ Lulus, 0 error |
| `npm run test` (Vitest) | ✅ 8 file, 70 test lulus |
| `npm run build` (tsc + vite build) | ✅ Lulus (code-split; main chunk gzip ~77KB) |
| Dev server + fetch modul | ✅ HTTP 200 untuk halaman & modul utama |

> Lihat `QA-REPORT.md` untuk rincian audit dan `QA-FIX-LOG.md` untuk log perbaikan bug (10 bug: 1 P0, 2 P1, 5 P2, 2 P3 — semua fixed).

### Cakupan pengujian (sesuai daftar minimum)

- ✅ Pencarian produk (nama, SKU, barcode) — `productSearch.test.ts`
- ✅ Produk nonaktif tidak dapat dijual — `dataStore.test.ts`
- ✅ Stok tidak cukup / melebihi stok ditolak — `dataStore.test.ts`
- ✅ Kuantitas tidak melebihi stok — aturan di `cartStore` (updateQuantity) + validasi checkout
- ✅ Subtotal & total otomatis — `calc.test.ts`
- ✅ Diskon tidak membuat total negatif — `calc.test.ts`
- ✅ Pembayaran tunai kurang ditolak — `dataStore.test.ts`
- ✅ Kembalian dihitung benar — `calc.test.ts`, `dataStore.test.ts`
- ✅ Checkout mengurangi stok tepat sekali — `dataStore.test.ts`
- ✅ Batal mengembalikan stok tepat sekali — `dataStore.test.ts`
- ✅ Laporan mengabaikan transaksi batal — `reports.test.ts`, `dataStore.test.ts`
- ✅ Snapshot item tidak berubah saat harga produk diedit — `dataStore.test.ts`
- ✅ Reset demo data (resetData → mock awal) — `dataStore.test.ts` (beforeEach) & `SettingsPage`
- ✅ Print view menyembunyikan elemen aplikasi — print CSS `src/index.css` (struktur portal)
- ✅ Semua halaman render tanpa crash — `smoke.test.tsx` (10 halaman)

## Masalah / Catatan yang Belum Selesai

- **Belum diuji di browser nyata** (klik, scan barcode fisik, dialog cetak). Verifikasi sejauh ini: typecheck, build, unit test, smoke render (jsdom), dan dev server 200. Direkomendasikan uji manual di Chrome/Edge.
- `npm audit` melaporkan 9 vulnerabilities (4 moderate, 3 high, 2 critical) pada **dependency dev** (Vite/esbuild v5 yang dideprekasi). Tidak memengaruhi runtime produksi demo; jangan `npm audit fix --force` karena berisiko breaking. Catatan: upgrade ke Vite 6/7 + Recharts 3 + zod v4 direkomendasikan untuk proyek berikutnya.
- **Lint (ESLint)** belum dikonfigurasi (lihat keputusan #7).
- `localStorage` hanya untuk demo; bukan database produksi. Tidak ada backend/payment gateway/QRIS otomatis/sinkronisasi cloud.

## Cara Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
# Akun demo: owner/owner123, admin/admin123, kasir/kasir123
npm run test       # 45 test
npm run typecheck  # tsc
npm run build      # production build -> dist/
```

## Langkah Selanjutnya (di luar MVP frontend)

- Uji manual end-to-end di browser (checkout, scan, cetak 58mm/80mm).
- Upgrade Vite/Recharts/Zod dan tambah ESLint + React Testing Library.
- Integrasi REST API melalui service layer (ganti `services/*`), hapus mock data.
- Auth & role via server; payment gateway & QRIS otomatis.
