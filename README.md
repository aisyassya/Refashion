# ReFashion

Marketplace fashion berkelanjutan berbasis upcycling dan jasa penjahit.

**Teknologi:** Vue.js, Node.js, Express, PostgreSQL

## Menjalankan di laptop

Butuh Node.js 22 atau lebih baru dan PostgreSQL.

1. Buat database PostgreSQL bernama `refashion`.
2. Salin `.env.example` menjadi `.env`, lalu isi:
   - `DATABASE_URL`: user, password, dan port PostgreSQL di laptopmu
   - `JWT_SECRET`: teks acak minimal 32 karakter. Buat dengan
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. `npm install` lalu `npm --prefix frontend install`
4. `npm run db:init`
5. Terminal 1: `npm run dev`
6. Terminal 2: `npm --prefix frontend run dev`
7. Buka http://localhost:5173


## Pengujian

- `npm run test:api` (server harus sedang jalan; pakai database lokal)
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
| Transaksi pakaian rusak, marketplace produk upcycling | Hanifa | Belum |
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
| GET | `/api/notifikasi`, `/api/notifikasi/jumlah` | Sudah masuk |
| PATCH | `/api/notifikasi/:id/baca`, `/api/notifikasi/baca-semua` | Sudah masuk |

## Panduan melanjutkan

**Melindungi API**

```js
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';
router.post('/', wajibMasuk, wajibPeran('penjahit'), controller);
```

Data pengguna yang sedang masuk ada di `req.pengguna`.

**Menambah route yang menerima JSON** di `src/app.js`: pasang di bawah `app.use(express.json())`
dan di atas penanganan `/api` yang tidak ditemukan.

**Memanggil API dari halaman**

```js
import { api } from '../lib/api';
const data = await api('/alamat', { method: 'POST', body: { ... } });
```

**Menambah halaman:** buat file di `frontend/src/views`, lalu ganti `halaman(...)` di
`frontend/src/router/index.js`. Pakai `meta: { peran: 'penjahit' }` atau `{ wajibMasuk: true }`.

**Mengirim notifikasi**

```js
import { kirimNotifikasi } from '../services/notifikasi.service.js';
await kirimNotifikasi({ penggunaId, judul, pesan, tautan: '/halaman' });
// Di dalam transaksi database: kirimNotifikasi(data, client)
```

**Transaksi pakaian rusak (Hanifa):** status `tersedia`, `dipesan`, `terjual`. Hanya `tersedia`
yang tampil di marketplace dan bisa diubah atau dihapus pemilik. Tombol beli ditambahkan di
`DetailPakaian.vue`. Saat memesan, ubah status dengan syarat `status = 'tersedia'` supaya
satu pakaian tidak dibeli dua orang.

**Tabel baru:** tambahkan di `database/skema.sql` dengan `CREATE TABLE IF NOT EXISTS`,
lalu jalankan `npm run db:init`.

## Catatan hosting (Zikri)

- Build: `npm install && npm --prefix frontend install && npm run build`. Pastikan
  devDependencies frontend ikut terpasang karena Vite dibutuhkan saat build.
- Jalankan: `npm start`. Express sekaligus menyajikan hasil build Vue.
- Environment variable: `DATABASE_URL`, `JWT_SECRET` (buat baru, jangan pakai yang lokal),
  dan `PORT` bila diminta hosting.
- Buat tabel di database online: jalankan `node scripts/inisialisasi-database.js`
  dengan `DATABASE_URL` mengarah ke database online. Database online mungkin meminta SSL.
- Di belakang proxy hosting, atur `app.set('trust proxy', ...)` sesuai dokumentasi hosting
  supaya pembatas percobaan login bekerja per pengunjung.
- Foto disimpan di database, tidak perlu penyimpanan file terpisah.
