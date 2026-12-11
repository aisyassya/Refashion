CREATE TABLE IF NOT EXISTS pengguna (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  peran         VARCHAR(20) NOT NULL CHECK (peran IN ('pembeli', 'penjahit')),
  no_hp         VARCHAR(20),
  alamat        TEXT,
  dibuat_pada   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pakaian_rusak (
  id           SERIAL PRIMARY KEY,
  pemilik_id   INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  nama         VARCHAR(150) NOT NULL,
  deskripsi    TEXT NOT NULL,
  kerusakan    TEXT NOT NULL,
  ukuran       VARCHAR(20),
  harga        INTEGER NOT NULL CHECK (harga >= 0),
  foto         BYTEA,
  foto_versi   INTEGER NOT NULL DEFAULT 0,
  status       VARCHAR(20) NOT NULL DEFAULT 'tersedia'
               CHECK (status IN ('tersedia', 'dipesan', 'terjual')),
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pakaian_rusak ADD COLUMN IF NOT EXISTS foto BYTEA;
ALTER TABLE pakaian_rusak ADD COLUMN IF NOT EXISTS foto_versi INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pakaian_rusak DROP COLUMN IF EXISTS foto_url;

CREATE TABLE IF NOT EXISTS notifikasi (
  id           SERIAL PRIMARY KEY,
  pengguna_id  INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  judul        VARCHAR(150) NOT NULL,
  pesan        TEXT NOT NULL,
  dibaca       BOOLEAN NOT NULL DEFAULT FALSE,
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE notifikasi ADD COLUMN IF NOT EXISTS tautan TEXT;

CREATE TABLE IF NOT EXISTS keranjang_pakaian (
  id SERIAL PRIMARY KEY,
  penjahit_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  pakaian_id INTEGER NOT NULL REFERENCES pakaian_rusak(id) ON DELETE CASCADE,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (penjahit_id, pakaian_id)
);

CREATE TABLE IF NOT EXISTS pesanan_pakaian (
  id SERIAL PRIMARY KEY,
  kode_pesanan VARCHAR(40) NOT NULL UNIQUE,
  pakaian_id INTEGER NOT NULL REFERENCES pakaian_rusak(id),
  penjahit_id INTEGER NOT NULL REFERENCES pengguna(id),
  pemilik_id INTEGER NOT NULL REFERENCES pengguna(id),
  harga INTEGER NOT NULL CHECK (harga >= 0),
  alamat_pengiriman TEXT NOT NULL,
  metode_pembayaran VARCHAR(30) NOT NULL,
  catatan TEXT,
  status_pembayaran VARCHAR(30) NOT NULL DEFAULT 'dibayar',
  status_pesanan VARCHAR(30) NOT NULL DEFAULT 'menunggu_konfirmasi',
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produk_upcycling (
  id SERIAL PRIMARY KEY,
  penjahit_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  nama VARCHAR(150) NOT NULL,
  deskripsi TEXT NOT NULL,
  kategori VARCHAR(40) NOT NULL DEFAULT 'lainnya',
  ukuran VARCHAR(30) NOT NULL DEFAULT 'All Size',
  bahan_asal VARCHAR(120),
  harga INTEGER NOT NULL CHECK (harga >= 0),
  stok INTEGER NOT NULL DEFAULT 1 CHECK (stok >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'tersedia',
  foto BYTEA,
  foto_mime VARCHAR(50),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS keranjang_upcycling (
  id           SERIAL PRIMARY KEY,
  pembeli_id   INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  produk_id    INTEGER NOT NULL REFERENCES produk_upcycling(id) ON DELETE CASCADE,
  jumlah       INTEGER NOT NULL DEFAULT 1 CHECK (jumlah > 0),
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pembeli_id, produk_id)
);

CREATE TABLE IF NOT EXISTS pesanan_upcycling (
  id                 SERIAL PRIMARY KEY,
  kode_pesanan       VARCHAR(40) NOT NULL UNIQUE,
  pembeli_id         INTEGER NOT NULL REFERENCES pengguna(id),
  penjahit_id        INTEGER NOT NULL REFERENCES pengguna(id),
  total_harga        INTEGER NOT NULL CHECK (total_harga >= 0),
  alamat_pengiriman  TEXT NOT NULL,
  metode_pembayaran  VARCHAR(30) NOT NULL,
  catatan            TEXT,
  no_resi            VARCHAR(100),
  status_pembayaran  VARCHAR(30) NOT NULL DEFAULT 'menunggu_pembayaran',
  status_pesanan     VARCHAR(30) NOT NULL DEFAULT 'menunggu_konfirmasi',
  dibuat_pada        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pesanan_upcycling ADD COLUMN IF NOT EXISTS no_resi VARCHAR(100);

CREATE TABLE IF NOT EXISTS item_pesanan_upcycling (
  id            SERIAL PRIMARY KEY,
  pesanan_id    INTEGER NOT NULL REFERENCES pesanan_upcycling(id) ON DELETE CASCADE,
  produk_id     INTEGER NOT NULL REFERENCES produk_upcycling(id),
  jumlah        INTEGER NOT NULL CHECK (jumlah > 0),
  harga_satuan  INTEGER NOT NULL CHECK (harga_satuan >= 0)
);

CREATE TABLE IF NOT EXISTS layanan_jahit (
  id              SERIAL PRIMARY KEY,
  penjahit_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  nama_layanan    VARCHAR(150) NOT NULL,
  deskripsi       TEXT NOT NULL,
  kategori        VARCHAR(40) NOT NULL DEFAULT 'perbaikan',
  estimasi_hari   INTEGER NOT NULL DEFAULT 3 CHECK (estimasi_hari >= 1),
  harga_mulai     INTEGER NOT NULL CHECK (harga_mulai >= 0),
  status          VARCHAR(20) NOT NULL DEFAULT 'aktif'
                  CHECK (status IN ('aktif', 'nonaktif')),
  dibuat_pada     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portofolio_penjahit (
  id              SERIAL PRIMARY KEY,
  penjahit_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  judul           VARCHAR(150) NOT NULL,
  kategori        VARCHAR(40) NOT NULL DEFAULT 'upcycling',
  deskripsi       TEXT NOT NULL,
  foto_url        TEXT,
  tahun_karya     INTEGER CHECK (tahun_karya >= 1900 AND tahun_karya <= 2100),
  dibuat_pada     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pesanan_jasa (
  id                  SERIAL PRIMARY KEY,
  layanan_id          INTEGER NOT NULL REFERENCES layanan_jahit(id) ON DELETE CASCADE,
  pembeli_id          INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  penjahit_id         INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  jumlah              INTEGER NOT NULL DEFAULT 1 CHECK (jumlah >= 1),
  catatan_permintaan  TEXT NOT NULL,
  catatan_ukuran      TEXT,
  estimasi_harga      INTEGER NOT NULL CHECK (estimasi_harga >= 0),
  status              VARCHAR(30) NOT NULL DEFAULT 'menunggu_konfirmasi'
                      CHECK (status IN ('menunggu_konfirmasi', 'diterima', 'dikerjakan', 'selesai', 'ditolak', 'dibatalkan')),
  dibuat_pada         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_keranjang_pakaian_penjahit
  ON keranjang_pakaian (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_pakaian_penjahit
  ON pesanan_pakaian (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_pakaian_pemilik
  ON pesanan_pakaian (pemilik_id);

CREATE INDEX IF NOT EXISTS idx_produk_upcycling_penjahit
  ON produk_upcycling (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_produk_upcycling_status_stok
  ON produk_upcycling (status, stok);

CREATE INDEX IF NOT EXISTS idx_keranjang_upcycling_pembeli
  ON keranjang_upcycling (pembeli_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_upcycling_pembeli
  ON pesanan_upcycling (pembeli_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_upcycling_penjahit
  ON pesanan_upcycling (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_layanan_jahit_penjahit
  ON layanan_jahit (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_layanan_jahit_status
  ON layanan_jahit (status);

CREATE INDEX IF NOT EXISTS idx_portofolio_penjahit_penjahit
  ON portofolio_penjahit (penjahit_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_jasa_pembeli
  ON pesanan_jasa (pembeli_id);

CREATE INDEX IF NOT EXISTS idx_pesanan_jasa_penjahit
  ON pesanan_jasa (penjahit_id);

-- Pesanan jasa jahit: foto barang, cara pengantaran, dan pembayaran
ALTER TABLE pesanan_jasa ADD COLUMN IF NOT EXISTS foto_barang BYTEA;
ALTER TABLE pesanan_jasa ADD COLUMN IF NOT EXISTS metode_pengantaran VARCHAR(20) NOT NULL DEFAULT 'antar_toko';
ALTER TABLE pesanan_jasa ADD COLUMN IF NOT EXISTS alamat_jemput TEXT;
ALTER TABLE pesanan_jasa ADD COLUMN IF NOT EXISTS metode_pembayaran VARCHAR(30) NOT NULL DEFAULT 'transfer_bank';
ALTER TABLE pesanan_jasa ADD COLUMN IF NOT EXISTS status_pembayaran VARCHAR(30) NOT NULL DEFAULT 'menunggu_pembayaran';
