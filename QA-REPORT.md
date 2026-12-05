# QA-REPORT — SimplePOS

Tanggal: 2026-12-04. Auditor: Agent (Senior QA Engineer).
Basis: PRD v1.0.0, AGENTS.md. Semua pernyataan hasil diambil dari perintah yang **benar-benar dijalankan**.

## Ringkasan

- Aplikasi frontend MVP tetap stabil dan konsisten setelah audit serta perbaikan.
- **Total bug ditemukan: 10** → **P0: 1 · P1: 2 · P2: 5 · P3: 2**. Seluruhnya **diperbaiki/terverifikasi**.
- Automated tests: **70/70 lulus** (8 file). Typecheck, lint, build: **lulus**.
- Sisa `npm audit`: **7 vulnerability** (3 moderate, 2 high, 2 critical) — mayoritas **dev-only**; satu runtime (zod) dinilai **tidak tereksploitasi pada penggunaan demo** (lihat bagian Keamanan).

## Fitur yang Diperiksa

| # | Fitur | Status | Bukti |
|---|---|---|---|
| 1 | Login owner/admin/kasir | ✅ Lulus | `authStore.test.ts` (8 test) |
| 2 | Login kredensial salah / pengguna nonaktif | ✅ Lulus | `authStore.test.ts` |
| 3 | Logout & sesi persisten (refresh) | ✅ Lulus | `authStore.test.ts`, kode `authStore` (persist) |
| 4 | Akses halaman sesuai role + route protection | ✅ Lulus | `meta.test.ts`, `guards.tsx` |
| 5 | Dashboard (statistik, grafik, terlaris, stok) | ✅ Lulus | `reports.test.ts`, smoke render |
| 6 | POS: cari nama/SKU/barcode, filter kategori, keranjang | ✅ Lulus | `productSearch.test.ts`, smoke render |
| 7 | Checkout tunai (kurang/pas/lebih), non-tunai | ✅ Lulus | `CheckoutModal.test.tsx`, `dataStore.test.ts` |
| 8 | Pencegahan transaksi ganda + keranjang dikosongkan | ✅ Lulus | `CheckoutModal.test.tsx` (klik 2× → 1 transaksi) |
| 9 | Stok berkurang sekali & kembalian benar | ✅ Lulus | `dataStore.test.ts` |
| 10 | Produk CRUD, SKU unik, harga/stok valid, anti-NaN | ✅ Lulus | `dataStore.test.ts` |
| 11 | Kategori CRUD & laporan kategori benar | ✅ Lulus | `reports.test.ts` (fix BUG-002) |
| 12 | Stok masuk/keluar/penyesuaian + riwayat | ✅ Lulus | `dataStore.test.ts`, smoke render |
| 13 | Transaksi: riwayat, filter, detail, batal + restock | ✅ Lulus | `dataStore.test.ts` |
| 14 | Transaksi batal tidak dihitung sebagai pendapatan | ✅ Lulus | `reports.test.ts`, `dataStore.test.ts` |
| 15 | Laporan: ringkasan, per produk/kategori/metode, export | ✅ Lulus | `reports.test.ts`, smoke render |
| 16 | Pengguna CRUD + role + akun sendiri dilindungi | ✅ Lulus | `authStore.test.ts`, code review |
| 17 | Pengaturan + reset demo (tidak merusak state) | ✅ Lulus | `SettingsPage`, smoke render |
| 18 | Print CSS 58mm/80mm menyembunyikan UI | ⚠️ Sebagian | `index.css` (struktur); perlu browser |
| 19 | Responsivitas 1366/1920/tablet/mobile | ⚠️ Sebagian | code review; perlu browser |
| 20 | Scanner fisik & printer fisik | ❌ Belum diverifikasi | tidak ada perangkat |

## Automated Tests (dijalankan)

```
npm run typecheck   -> tsc -b --noEmit            ✅ 0 error
npm run lint        -> eslint . (ESLint 9)         ✅ 0 error
npm run test        -> Vitest                      ✅ 70/70 lulus (8 file)
npm run build       -> tsc -b && vite build        ✅ lulus (code-split)
```

Rincian file test:
- `src/utils/calc.test.ts` (12) — subtotal, diskon, pajak, total, kembalian.
- `src/utils/productSearch.test.ts` (7) — cari nama/SKU/barcode, kategori.
- `src/utils/reports.test.ts` (9) — ringkasan, harian, terlaris, kategori, metode, rentang.
- `src/stores/dataStore.test.ts` (15) — checkout, stok sekali, batal, snapshot, validasi, anti-NaN.
- `src/stores/authStore.test.ts` (7) — login/logout/sesi.
- `src/routes/meta.test.ts` (6) — defaultHomeFor & canAccess per role.
- `src/features/pos/CheckoutModal.test.tsx` (3) — double-submit, uang kurang, keranjang kosong.
- `src/smoke.test.tsx` (10) — render semua halaman tanpa crash.

## Temuan Berdasarkan Prioritas

| Prioritas | Jumlah | Status |
|---|---|---|
| P0 — Critical | 1 | Fixed |
| P1 — High | 2 | Fixed |
| P2 — Medium | 5 | Fixed |
| P3 — Low | 2 | Fixed |

Detail & bukti perbaikan: `QA-FIX-LOG.md`.

## Keamanan & Dependency

`npm audit` setelah perbaikan: **7 vulnerabilities (3 moderate, 2 high, 2 critical)**.

| Paket | Severity | Lingkup | Penilaian risiko nyata | Tindakan |
|---|---|---|---|---|
| `tinypool` (via Vitest) | Critical | Dev/test saja | Tidak ikut bundle produksi; hanya saat `npm test` | Dokumentasi + rekomendasi upgrade Vitest v5 |
| `vitest` / `@vitest/mocker` | Moderate | Dev/test | Sama seperti di atas | Dokumentasi |
| `esbuild` / `vite` | Moderate | Dev server | Hanya saat `npm run dev`; tidak di produksi | Dokumentasi + rekomendasi Vite v7/8 |
| `zod` | High | **Runtime** | Memori habis saat validasi koleksi besar; form kami kecil & terbatas → **tidak tereksploitasi** | Dokumentasi + rekomendasi Zod v4 |
| ~~`react-router`~~ | ~~High~~ | Runtime | **Diperbaiki**: upgrade react-router-dom v6→v7 | Fixed (typecheck/test/build lulus) |

Catatan keamanan:
- Tidak ada `dangerouslySetInnerHTML`/innerHTML → risiko **XSS rendah**. Semua output teks di-escape React.
- Tidak ada secret/API key di frontend; password hanya di mock data demo.
- Autentikasi & role **simulasi frontend** — bukan security boundary (sesuai PRD §5.10).
- `localStorage` = demo, bukan database produksi.

## Pengujian yang Belum Dapat Dilakukan

- **Uji browser manual** (klik, drag, scroll, dialog cetak, scan fisik) — tidak tersedia browser automation/Playwright di environment ini.
- **Scanner barcode fisik & printer thermal fisik** — tidak ada perangkat.
- **Responsivitas nyata** pada ukuran layar — hanya verifikasi kode + render (jsdom).

## Status Kesiapan Aplikasi

- **Siap untuk demo / staging frontend**: ✅ ya (stabil, teruji, lint/build hijau).
- **Siap produksi nyata (uang, multi-user, backend)**: ❌ tidak — belum ada backend/auth server/payment.
