# SimplePOS — Simple Point of Sale

Aplikasi kasir (POS) berbasis web untuk toko retail, minimarket, dan toko kelontong. Frontend MVP dengan mock data dan persistensi `localStorage` — **tanpa backend**.

## Fitur

- **Dashboard** — ringkasan penjualan, grafik harian (filter 7/14/30 hari), transaksi terbaru, produk terlaris, notifikasi stok menipis.
- **Kasir / POS** — cari produk (nama/SKU/barcode), filter kategori, barcode scanner (keyboard emulation), keranjang, kuantitas, diskon, pajak, total otomatis.
- **Checkout & Pembayaran** — Tunai / Transfer Bank / QRIS (manual) / Debit / E-Wallet, uang cepat, validasi nominal, kembalian, anti double-submit.
- **Struk** — preview, cetak ulang, ukuran 58mm & 80mm, print CSS menyembunyikan UI aplikasi.
- **Produk** — CRUD lengkap + upload gambar + aktivasi/nonaktif + validasi (SKU unik, harga > 0, stok ≥ 0).
- **Kategori** — CRUD + ikon + warna + jumlah produk; kategori terpakai tidak dapat dihapus.
- **Stok Barang** — stok masuk/keluar/penyesuaian + riwayat stock movement (stok sebelum/sesudah).
- **Transaksi** — riwayat, pencarian, filter (tanggal/metode/status), detail, pembatalan dengan alasan (stok dikembalikan).
- **Laporan** — ringkasan, per produk/kategori/metode, grafik, export CSV/Excel/PDF (frontend).
- **Pengguna** — CRUD + role (owner/admin/cashier) + aktivasi (simulasi login).
- **Pengaturan** — info toko, pajak, diskon default, prefix transaksi, ukuran struk, reset data demo.

## Stack

React 18 · TypeScript (strict) · Vite · Tailwind CSS · React Router · Zustand · Lucide React · Recharts · React Hook Form · Zod · date-fns · Vitest

## Cara Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
```

### Akun Demo

| Role | Username | Password |
|---|---|---|
| Pemilik | `owner` | `owner123` |
| Admin | `admin` | `admin123` |
| Kasir | `kasir` | `kasir123` |

> Autentikasi & role adalah simulasi frontend, bukan keamanan produksi.

## Verifikasi

```bash
npm run typecheck   # tsc -b --noEmit
npm run test        # Vitest (45 test)
npm run build       # tsc + vite build -> dist/
```

## Struktur

```
src/
├── components/{ui,layout,shared}/
├── features/{dashboard,pos,products,categories,inventory,transactions,reports,users,settings,auth}/
├── hooks/
├── services/        # storage aman (abstraksi siap ganti ke API)
├── stores/          # Zustand (data, cart, auth, settings, ui)
├── types/
├── utils/           # money, calc, format, reports, export, productSearch
├── mock-data/
├── routes/
└── App.tsx
```

## Catatan Scope

Fitur berikut **tidak termasuk** MVP ini (sesuai PRD §2.2): backend API, database server, payment gateway, QRIS otomatis, multi-branch, supplier, akuntansi, integrasi marketplace, sinkronisasi cloud, multi-tenant, auth server. `localStorage` hanya untuk demo — bukan database produksi.

Lihat `IMPLEMENTATION-PLAN.md` untuk pemetaan requirement, keputusan teknis, dan hasil pengujian.
