# QA-IMPLEMENTATION-PLAN — SimplePOS

Rencana audit & pengujian QA (dibuat sebelum perubahan besar). Status akhir diperbarui setelah eksekusi.

## Lingkup Audit

1. **Struktur & arsitektur** — konsistensi folder feature-based, satu sumber kebenaran data.
2. **State & localStorage** — persistensi, validasi data rusak, konsistensi antar store.
3. **Validasi input & error handling** — form, field numerik, pesan error.
4. **Role & permission** — login per role, route guard, sidebar.
5. **Integritas data** — transaksi/stok/snapshot/laporan konsisten.
6. **Keamanan & dependency** — `npm audit`, deprecation, XSS, sesi, localStorage.
7. **UI & responsivitas** — desktop/tablet/mobile, modal, tabel, toast, empty/loading/error.
8. **Barcode & printing** — input scanner, print CSS 58/80mm.

## Matriks Pengujian

| Area | Metode | Status |
|---|---|---|
| Autentikasi & role | Unit test store + meta | Done |
| Dashboard | Unit test laporan + smoke render | Done |
| POS (cari/barcode/keranjang) | Unit test + smoke render | Done |
| Checkout (tunai/non-tunai, double-submit) | Unit test + integrasi RTL (jsdom) | Done |
| Receipt & print | Code review CSS + smoke | Sebagian (perlu browser) |
| Produk (CRUD, SKU unik, NaN) | Unit test store + smoke | Done |
| Kategori (CRUD, terpakai, laporan) | Unit test + smoke | Done |
| Stok (masuk/keluar/sesuaikan, riwayat) | Unit test store + smoke | Done |
| Transaksi (riwayat, batal, restock) | Unit test store | Done |
| Laporan (ringkasan, kategori, metode, export) | Unit test + smoke | Done |
| Pengguna (CRUD, role, akun sendiri) | Unit test + code review | Done |
| Pengaturan (toko, transaksi, reset) | Code review + smoke | Done |
| Responsivitas | Code review | Sebagian (perlu browser) |
| Barcode scanner fisik & printer fisik | — | **Belum diverifikasi** (tidak ada perangkat) |

## Hasil Akhir

- `npm run typecheck` ✅, `npm run lint` ✅, `npm run test` ✅ (70 test), `npm run build` ✅.
- `npm audit`: 7 sisa (3 moderate, 2 high, 2 critical) — rincian di `QA-REPORT.md`.
- Bug ditemukan & diperbaiki: 10 (1 P0, 2 P1, 5 P2, 2 P3) — rincian di `QA-FIX-LOG.md`.
