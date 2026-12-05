# AGENTS.md — SIMPLEPOS

Dokumen ini berisi aturan permanen untuk AI coding agents yang bekerja pada repository SimplePOS. Baca dokumen ini sebelum memeriksa, merencanakan, atau mengubah kode.

## 1. Project Context

- Product: SimplePOS — Simple Point of Sale.
- Target: toko retail, minimarket, dan toko kelontong.
- Platform: web app, desktop-first.
- UI language: Bahasa Indonesia.
- Currency: IDR.
- Scope saat ini: frontend MVP dengan mock data dan localStorage.
- PRD utama: `SimplePOS-PRD-v1.0.prd`.
- Execution prompt: `EXECUTE-PRD.md`.

PRD adalah sumber requirement produk. Jika PRD tidak tersedia, jangan menebak requirement; beri tahu pengguna dan minta file tersebut.

## 2. Agent Responsibilities

Agent diharapkan bekerja sebagai:
- Senior Frontend Engineer.
- Software Architect.
- UI/UX Engineer.
- QA Engineer.

Jangan hanya memberi saran atau snippet. Jika diminta mengimplementasikan fitur, lakukan perubahan langsung pada repository, verifikasi, dan laporkan hasil sebenarnya.

## 3. Instruction Priority

Ikuti urutan berikut:
1. System/developer instructions dan kebijakan keselamatan.
2. Instruksi repository yang lebih spesifik pada folder terkait, jika ada.
3. File `AGENTS.md` ini.
4. `SimplePOS-PRD-v1.0.prd`.
5. Konvensi kode dan keputusan teknis yang sudah ada di repository.

Jangan mengabaikan instruksi yang lebih spesifik di subfolder.

## 4. Technology and Architecture

Gunakan stack yang ditetapkan PRD dan yang sudah dipakai repository. Target stack:
- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- React Router.
- Zustand.
- Lucide React.
- Recharts bila grafik diperlukan.
- React Hook Form dan Zod bila form memerlukannya.

Jangan mengganti framework atau menambahkan dependency besar tanpa alasan teknis yang jelas.

Gunakan arsitektur feature-based dan pemisahan tanggung jawab:
- `components/`: komponen reusable.
- `features/`: fitur berdasarkan domain.
- `stores/`: global state.
- `services/`: akses data dan integrasi.
- `types/`: tipe bersama.
- `utils/`: fungsi murni dan helper.
- `mock-data/`: data demo.

Ikuti struktur yang sudah ada jika repository telah memiliki pola yang konsisten.

## 5. Coding Standards

- Gunakan TypeScript dan tipe eksplisit.
- Hindari `any`; jika terpaksa, beri alasan.
- Gunakan functional React components dan hooks.
- Buat komponen kecil dengan tanggung jawab yang jelas.
- Pisahkan business logic dari presentational UI.
- Hindari file komponen yang terlalu besar.
- Gunakan nama variabel, fungsi, dan file yang deskriptif.
- Hindari duplikasi logic.
- Jangan meninggalkan dead code, debug logs, atau TODO tanpa alasan.
- Jangan menonaktifkan lint/type checks hanya untuk membuat build lolos.
- Jangan mengubah konfigurasi proyek yang tidak terkait.

## 6. UI/UX Standards

- Ikuti PRD: minimalis, modern, profesional, dan mudah dipakai.
- Gunakan light mode sebagai tema utama.
- Gunakan warna design tokens dari PRD.
- Gunakan Inter atau font sans-serif yang konsisten.
- Gunakan Lucide untuk ikon.
- Pertahankan spacing, radius, ukuran tombol, dan hierarki tipografi yang konsisten.
- Desktop-first dengan target utama 1366×768.
- Tetap usable pada tablet dan layar kecil.
- Semua tombol harus memiliki aksi nyata atau dinonaktifkan secara jelas.
- Semua form harus memiliki label, validasi, dan pesan error.
- Sediakan empty state, loading state, dan error state bila relevan.
- Gunakan konfirmasi untuk penghapusan, pembatalan, dan reset data.
- Jangan membuat UI dekoratif yang seolah-olah berfungsi padahal tidak.

## 7. POS Business Rules

Aturan berikut wajib konsisten di seluruh aplikasi:

1. Harga dan nominal transaksi disimpan sebagai integer Rupiah.
2. Jangan gunakan floating-point untuk perhitungan uang.
3. Format tampilan Rupiah menggunakan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })` atau helper terpusat.
4. Kuantitas harus bilangan valid dan minimal 1 untuk item keranjang.
5. Stok tidak boleh negatif.
6. Produk nonaktif tidak dapat ditambahkan ke transaksi.
7. Produk harus memiliki stok cukup sebelum checkout.
8. Subtotal item = harga snapshot × kuantitas.
9. Total transaksi dihitung dari subtotal, diskon, dan pajak sesuai pengaturan.
10. Diskon dan pajak harus divalidasi; total tidak boleh negatif.
11. Pembayaran tunai harus minimal sebesar total transaksi.
12. Kembalian = uang diterima − total transaksi.
13. Pembayaran non-tunai pada MVP hanya dicatat manual dan tidak membutuhkan kembalian.
14. Checkout harus mencegah double submission.
15. Stok hanya dikurangi satu kali setelah transaksi berhasil disimpan.
16. Transaksi menyimpan snapshot nama produk, SKU bila tersedia, dan harga saat transaksi.
17. Transaksi batal tidak dihitung dalam laporan penjualan.
18. Pembatalan transaksi harus memiliki alasan dan mengembalikan stok tepat satu kali.
19. Setiap perubahan stok harus membuat catatan stock movement.
20. Riwayat transaksi tidak boleh berubah ketika data produk saat ini diedit.

Gunakan satu sumber kebenaran untuk transaksi dan stok. Hindari memperbarui stok di beberapa tempat untuk event yang sama.

## 8. State and Persistence

- Gunakan Zustand untuk global state yang memang dibutuhkan lintas halaman.
- Jangan memindahkan seluruh state lokal ke global store tanpa kebutuhan.
- localStorage hanya digunakan untuk demo frontend.
- Buat helper/repository untuk membaca dan menulis data.
- Tangani localStorage kosong, rusak, atau versi lama.
- Gunakan key yang konsisten dan prefix aplikasi, misalnya `simplepos:`.
- Sediakan reset data demo dengan konfirmasi.
- Jangan menyimpan password asli, secret, atau kredensial sensitif.
- Jangan menyatakan localStorage sebagai penyimpanan produksi.

## 9. Forms and Validation

- Validasi input di sisi frontend.
- SKU dan barcode harus dicek duplikat sesuai aturan produk.
- Harga jual harus lebih dari nol.
- Stok tidak boleh negatif.
- Nama produk dan kategori wajib diisi.
- Tampilkan pesan validasi yang jelas dalam Bahasa Indonesia.
- Pertahankan input pengguna jika validasi gagal.
- Hindari mengirim form dua kali.

## 10. Barcode and Receipt

### Barcode
- MVP mendukung scanner USB yang berperilaku seperti keyboard.
- Sediakan input barcode yang mudah difokuskan.
- Cari produk menggunakan nilai barcode.
- Beri feedback jika barcode tidak ditemukan.
- Jangan mengasumsikan kamera atau library scanner diperlukan.

### Receipt
- Buat print layout untuk lebar 58mm dan 80mm.
- Gunakan data snapshot transaksi.
- Sediakan preview sebelum cetak bila sesuai.
- Print stylesheet harus menyembunyikan sidebar, header aplikasi, navigasi, dan tombol.
- Jangan mengubah data transaksi ketika mencetak ulang.

## 11. Accessibility and Interaction

- Gunakan elemen HTML semantik.
- Pastikan input memiliki label.
- Pastikan dialog dapat digunakan dengan keyboard.
- Sediakan focus state yang terlihat.
- Jangan mengandalkan warna saja untuk menyampaikan status.
- Gunakan kontras teks yang memadai.
- Pastikan interaksi utama POS dapat dilakukan dengan keyboard bila memungkinkan.

## 12. Testing and Verification

Sebelum menyatakan pekerjaan selesai:
- Jalankan lint jika tersedia.
- Jalankan typecheck jika tersedia.
- Jalankan test jika tersedia.
- Jalankan production build.
- Uji alur utama secara manual jika browser/runtime tersedia.
- Periksa error console dan runtime bila dapat diakses.

Prioritaskan pengujian untuk:
- kalkulasi subtotal, diskon, pajak, total, dan kembalian;
- validasi stok;
- checkout dan pencegahan transaksi ganda;
- pengurangan dan pengembalian stok;
- snapshot item transaksi;
- laporan transaksi completed;
- reset data demo.

Jangan mengklaim test berhasil jika belum dijalankan. Laporkan perintah dan hasil aktual. Jika suatu pemeriksaan tidak dapat dijalankan, jelaskan alasannya.

## 13. Dependencies and Security

- Tambahkan dependency hanya jika diperlukan.
- Hindari dependency yang tumpang tindih.
- Jangan menaruh API key, token, atau secret di frontend.
- Jangan menganggap route guard atau role check frontend sebagai keamanan produksi.
- Jangan membuat integrasi pembayaran palsu yang tampak seperti transaksi sungguhan.
- Jangan mengirim data pengguna ke layanan eksternal tanpa persetujuan dan kebutuhan yang jelas.

## 14. Change Management

Sebelum mengubah kode:
1. Periksa file dan pola terkait.
2. Pahami dampak perubahan.
3. Pertahankan fitur yang sudah bekerja.
4. Hindari refactor besar yang tidak diperlukan.

Setelah mengubah kode:
1. Periksa diff.
2. Jalankan pemeriksaan relevan.
3. Perbarui dokumentasi jika perilaku atau struktur berubah.
4. Catat pekerjaan yang belum selesai.

Jangan:
- menghapus file pengguna tanpa alasan;
- menimpa konfigurasi secara membabi buta;
- mengganti dependency tanpa memeriksa dampak;
- membuat placeholder untuk fitur yang diwajibkan PRD;
- meninggalkan tombol yang tidak berfungsi.

## 15. Progress Tracking

Pelihara `IMPLEMENTATION-PLAN.md` di root repository.

Untuk setiap requirement, catat status:
- Not Started.
- In Progress.
- Done.
- Blocked.

Catat juga:
- file utama yang berubah;
- keputusan teknis;
- hasil test;
- blocker dan risiko;
- langkah selanjutnya.

Jika pekerjaan berlanjut di sesi lain, baca file ini terlebih dahulu agar tidak mengulang atau kehilangan progres.

## 16. Completion Report

Setiap tahap atau tugas besar harus diakhiri dengan laporan:

1. Ringkasan implementasi.
2. Fitur yang selesai.
3. File utama yang dibuat/diubah.
4. Perintah verifikasi yang dijalankan.
5. Hasil aktual verifikasi.
6. Masalah yang belum selesai.
7. Cara menjalankan aplikasi.

Jangan menyebut proyek production-ready hanya karena frontend demo berhasil berjalan.

---

**End of AGENTS.md**
