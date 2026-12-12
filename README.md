# ReFashion

Marketplace fashion berkelanjutan berbasis upcycling dan jasa penjahit.

**Teknologi:** Vue.js, Node.js, Express, PostgreSQL

## Menjalankan di laptop

Butuh Node.js 22.9 atau lebih baru dan PostgreSQL.

1. Buat database PostgreSQL bernama `refashion`.
2. Salin `.env.example` menjadi `.env`, lalu isi:
  - `DATABASE_URL`: user, password, dan port PostgreSQL di laptopmu
  - `JWT_SECRET`: teks acak minimal 32 karakter. Buat dengan
     `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
3. `npm ci` lalu `npm --prefix frontend ci --include=dev`
4. `npm run db:init`
5. Terminal 1: `npm run dev`
6. Terminal 2: `npm --prefix frontend run dev`
7. Buka http://localhost:5173

Menjalankan hasil build seperti di server: `npm run build` lalu `npm run start:local`, buka http://127.0.0.1:3000.
`npm start` juga membaca `.env` jika file itu ada.

## Pengujian

- `npm run test:api` dan `npm run test:transaksi` (server harus sedang jalan; pakai database lokal)
- `npm run deploy:test -- URL` memeriksa layanan yang sudah berjalan tanpa menulis data
- `npm run build` untuk memastikan tampilan bisa dibangun

## Struktur folder

| Folder | Isi |
|---|---|
| `database/skema.sql` | Struktur tabel |
| `src/routes` | Alamat API |
| `src/controllers` | Menerima permintaan dan mengirim jawaban |
| `src/services` | Aturan dan validasi |
| `src/repositories` | Query database |
| `src/middleware` | Hak akses dan penanganan error |
| `frontend/src/views` | Halaman |
| `frontend/src/components` | Bagian yang dipakai ulang |
| `frontend/src/router` | Daftar halaman |

## Pembagian dan status

| Bagian | Anggota | Status |
|---|---|---|
| Beranda, auth, profil, dashboard, notifikasi, pakaian rusak | Aisyah | Selesai |
| Transaksi pakaian rusak, marketplace produk upcycling | Hanifa | Selesai |
| Stok, checkout, pengiriman, jasa jahit | Reza | Belum |
| Pesanan penjahit, integrasi, pengujian, deployment | Zikri | Belum |

## API yang sudah ada

| Method | Alamat | Akses |
|---|---|---|
| GET | `/api/health` | Semua |
| POST | `/api/auth/daftar`, `/api/auth/masuk` | Semua |
| GET | `/api/auth/saya` | Sudah masuk |
| PUT | `/api/profil` | Sudah masuk |
| GET | `/api/dashboard/pembeli` | Pembeli |
| GET | `/api/dashboard/penjahit` | Penjahit |
| GET | `/api/pakaian-rusak`, `/:id`, `/:id/foto` | Semua |
| GET | `/api/pakaian-rusak/saya` | Pembeli |
| POST, PUT, DELETE | `/api/pakaian-rusak`, `/:id` | Pembeli (pemilik) |
| GET, POST, DELETE | `/api/transaksi-pakaian/keranjang`, `/keranjang/:pakaianId` | Penjahit |
| POST | `/api/transaksi-pakaian/beli-langsung`, `/api/transaksi-pakaian/checkout` | Penjahit |
| GET | `/api/transaksi-pakaian/pesanan`, `/pesanan/:id` | Sudah masuk (pihak terkait) |
| PATCH | `/api/transaksi-pakaian/pesanan/:id/status` | Sudah masuk (pihak terkait) |
| GET | `/api/produk-upcycling`, `/:id`, `/:id/foto` | Semua |
| GET | `/api/produk-upcycling/saya` | Penjahit |
| POST, PUT, DELETE | `/api/produk-upcycling`, `/:id` | Penjahit (pemilik) |
| GET | `/api/notifikasi`, `/api/notifikasi/jumlah` | Sudah masuk |
| PATCH | `/api/notifikasi/:id/baca`, `/api/notifikasi/baca-semua` | Sudah masuk |

## Transaksi pakaian rusak & produk upcycling (Hanifa):

Pakaian rusak memiliki status tersedia, dipesan, dan terjual. Aksi keranjang (`/keranjang-pakaian`), beli langsung / checkout (`/checkout-pakaian`), dan daftar/status pesanan (`/pesanan-pakaian`) tersedia untuk alur pembelian pakaian rusak oleh penjahit serta pemantauan status pesanan.

Marketplace produk upcycling tersedia di `/produk-upcycling` (dan `/produk`), halaman detail di `/produk-upcycling/:id,` serta tambah/edit/hapus produk hasil upcycling oleh penjahit di  `/produk-upcycling/tambah` dan `/produk-upcycling/:id/edit.`

## Tes alur transaksi

Setelah `npm run dev` berjalan, buka terminal lain lalu jalankan `npm run test:api` (auth dan pakaian rusak) dan `npm run test:transaksi` (keranjang, checkout, status pesanan, stok, notifikasi).

## Catatan pembaruan jasa jahit

Pesanan jasa jahit sekarang memakai foto barang, pilihan pengantaran (antar ke toko atau dijemput driver),
metode pembayaran, dan harga tetap (harga layanan x jumlah). Setelah memasang pembaruan ini jalankan
`npm run db:init` sekali agar kolom baru ditambahkan ke database.

## Deployment

Panduan lengkap (Neon + Railway) ada di `docs/PANDUAN-DEPLOY.md`. Template catatan pengujian ada di `docs/MATRIKS-PENGUJIAN.md`.
Perintah penting: `npm run build`, `npm start`, `npm run db:init:cloud`, `npm run deploy:test -- URL`.
