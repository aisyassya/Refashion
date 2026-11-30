-- Tabel untuk bagian Anggota 1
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

-- Penyesuaian untuk database yang dibuat sebelum Tahap 5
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

-- Tahap 6: alamat halaman yang dibuka dari notifikasi
ALTER TABLE notifikasi ADD COLUMN IF NOT EXISTS tautan TEXT;
