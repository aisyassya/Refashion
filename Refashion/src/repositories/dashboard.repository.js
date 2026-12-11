import pool from '../db/pool.js';

export async function pakaianMilik(pemilikId) {
  const { rows } = await pool.query(
    `SELECT status, COUNT(*)::int AS jumlah FROM pakaian_rusak
     WHERE pemilik_id = $1 GROUP BY status`,
    [pemilikId],
  );
  return rows;
}

export async function jumlahPakaianTersedia() {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS jumlah FROM pakaian_rusak WHERE status = 'tersedia'`,
  );
  return rows[0].jumlah;
}

export async function jumlahNotifikasiBaru(penggunaId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS jumlah FROM notifikasi
     WHERE pengguna_id = $1 AND dibaca = FALSE`,
    [penggunaId],
  );
  return rows[0].jumlah;
}

// Semua transaksi uang milik satu pengguna (masuk dan keluar), tanpa yang dibatalkan.
// "selesai" = sudah final, "berjalan" = masih diproses.
export async function transaksiKeuangan(penggunaId) {
  const { rows } = await pool.query(
    `SELECT arah, sumber, nominal, final, bulan FROM (
       SELECT 'masuk' AS arah, 'Penjualan pakaian rusak' AS sumber, harga AS nominal,
              status_pesanan = 'selesai' AS final, dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM') AS bulan
         FROM pesanan_pakaian WHERE pemilik_id = $1 AND status_pesanan <> 'dibatalkan'
       UNION ALL
       SELECT 'keluar', 'Beli pakaian rusak', harga, status_pesanan = 'selesai', dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')
         FROM pesanan_pakaian WHERE penjahit_id = $1 AND status_pesanan <> 'dibatalkan'
       UNION ALL
       SELECT 'masuk', 'Penjualan produk upcycling', total_harga, status_pesanan = 'selesai', dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')
         FROM pesanan_upcycling WHERE penjahit_id = $1 AND status_pesanan <> 'dibatalkan'
       UNION ALL
       SELECT 'keluar', 'Beli produk upcycling', total_harga, status_pesanan = 'selesai', dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')
         FROM pesanan_upcycling WHERE pembeli_id = $1 AND status_pesanan <> 'dibatalkan'
       UNION ALL
       SELECT 'masuk', 'Jasa jahit', estimasi_harga, status = 'selesai', dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')
         FROM pesanan_jasa WHERE penjahit_id = $1 AND status NOT IN ('dibatalkan', 'ditolak')
       UNION ALL
       SELECT 'keluar', 'Pesan jasa jahit', estimasi_harga, status = 'selesai', dibuat_pada,
              to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')
         FROM pesanan_jasa WHERE pembeli_id = $1 AND status NOT IN ('dibatalkan', 'ditolak')
     ) t`,
    [penggunaId],
  );
  return rows;
}
