# PRODUCTION-READINESS — SimplePOS

Penilaian kesiapan aplikasi untuk demo, staging, dan produksi. Ini frontend MVP dengan mock data + localStorage, **bukan** aplikasi produksi siap uang.

## Fitur Siap (frontend demo)

- Dashboard, POS/Kasir, Produk, Kategori, Stok Barang, Transaksi, Laporan, Pengguna, Pengaturan.
- Checkout & pembayaran (tunai, transfer, QRIS manual, debit, e-wallet) dengan perhitungan integer Rupiah.
- Cetak struk 58mm/80mm (print CSS).
- Pencarian produk nama/SKU/barcode + barcode scanner keyboard emulation.
- Persistensi localStorage dengan versioning + reset demo.
- Autentikasi & role simulasi (owner/admin/cashier) + route guard.

## Fitur Belum Siap

- **Ekspor PDF** — bergantung `window.open` + dialog cetak browser (bisa diblokir popup). Excel memakai format `.xls` (HTML) — kompatibilitas terbatas.
- **Uji browser manual** (klik, scroll, dialog cetak, scanner fisik, printer fisik) — belum dilakukan (tidak ada tool/perangkat).
- **Responsivitas nyata** di tablet/mobile — hanya verifikasi kode.
- **Konsistensi multi-tab** — dua tab membuka aplikasi yang sama bisa menulis localStorage bersamaan (last-write-wins); tidak disinkronkan antar tab.

## Kebutuhan Backend (untuk produksi nyata)

- REST API untuk produk, kategori, transaksi, stok, pengguna, pengaturan.
- Service layer sudah disiapkan (`src/services/storage.ts` dapat diganti API service) — komponen tidak perlu diubah.

## Kebutuhan Database

- Database relasional (mis. PostgreSQL/MySQL) untuk transaksi & stok dengan transaksi SQL atomik.
- Satu sumber kebenaran stok di server; hindari update stok di beberapa tempat.

## Kebutuhan Autentikasi Server

- Login & sesi aman (JWT/httpOnly cookie, refresh token), password di-hash (bcrypt/argon2).
- Authorisasi role di **server**, bukan hanya frontend. Role frontend saat ini hanya UX, bukan security boundary.

## Kebutuhan Backup & Recovery

- Backup DB terjadwal + point-in-time recovery.
- Backup file upload produk/logo.
- Mekanisme migrasi data (saat ini hanya versioning sederhana di localStorage).

## Kebutuhan Keamanan

- Upgrade **zod** ke v4 dan **Vitest/Vite** ke versi terbaru (lihat `QA-REPORT.md`) — saat ini 7 advisory tersisa, mayoritas dev-only.
- Rate limiting, validasi server-side penuh, sanitasi input upload.
- Pindahkan credential & secret ke environment/server, jangan di frontend.
- Jangan pakai localStorage untuk data sensitif produksi.

## Kebutuhan Integrasi Pembayaran

- Payment gateway nyata (QRIS/VA/e-wallet) dengan signature & verifikasi server — **di luar scope MVP**.
- Saat ini pembayaran non-tunai hanya **dicatat manual** (sesuai PRD), bukan pembayaran sungguhan.

## Kebutuhan Deployment

- Build: `npm run build` → `dist/` (statis). Hosting statis (Vercel/Netlify/nginx) + fallback SPA untuk routing.
- Env: `VITE_*` hanya untuk konfigurasi non-secret.
- CI: jalankan `typecheck`, `lint`, `test`, `build` sebelum deploy.

## Rekomendasi

SimplePOS MVP **siap untuk demo & staging frontend**. Untuk **produksi nyata**, diperlukan backend + database + auth server + payment gateway (di luar scope MVP v1.0).
