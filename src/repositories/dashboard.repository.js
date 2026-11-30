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
