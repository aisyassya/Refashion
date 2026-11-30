import pool from '../db/pool.js';

// Foto tidak ikut diambil di daftar, cukup alamatnya
const PILIH = `
  SELECT p.id, p.pemilik_id, u.nama AS pemilik_nama, p.nama, p.deskripsi, p.kerusakan,
         p.ukuran, p.harga, p.status, p.dibuat_pada,
         CASE WHEN p.foto IS NULL THEN NULL
              ELSE '/api/pakaian-rusak/' || p.id || '/foto?v=' || p.foto_versi
         END AS foto_url
  FROM pakaian_rusak p JOIN pengguna u ON u.id = p.pemilik_id`;

export async function daftarTersedia(cari) {
  const { rows } = await pool.query(
    `${PILIH}
     WHERE p.status = 'tersedia'
       AND (p.nama ILIKE '%' || $1::text || '%' OR p.kerusakan ILIKE '%' || $1::text || '%')
     ORDER BY p.dibuat_pada DESC LIMIT 60`,
    [cari],
  );
  return rows;
}

export async function daftarMilik(pemilikId) {
  const { rows } = await pool.query(
    `${PILIH} WHERE p.pemilik_id = $1 ORDER BY p.dibuat_pada DESC`,
    [pemilikId],
  );
  return rows;
}

export async function cariById(id) {
  const { rows } = await pool.query(`${PILIH} WHERE p.id = $1`, [id]);
  return rows[0];
}

export async function ambilFoto(id) {
  const { rows } = await pool.query('SELECT foto FROM pakaian_rusak WHERE id = $1', [id]);
  return rows[0]?.foto;
}

export async function tambah(pemilikId, d) {
  const { rows } = await pool.query(
    `INSERT INTO pakaian_rusak (pemilik_id, nama, deskripsi, kerusakan, ukuran, harga, foto)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [pemilikId, d.nama, d.deskripsi, d.kerusakan, d.ukuran, d.harga, d.foto],
  );
  return rows[0].id;
}

// Hanya pemilik, dan hanya selama pakaian masih tersedia
export async function ubah(id, pemilikId, d) {
  const { rowCount } = await pool.query(
    `UPDATE pakaian_rusak
     SET nama = $3, deskripsi = $4, kerusakan = $5, ukuran = $6, harga = $7,
         foto = COALESCE($8::bytea, foto),
         foto_versi = foto_versi + CASE WHEN $8::bytea IS NULL THEN 0 ELSE 1 END
     WHERE id = $1 AND pemilik_id = $2 AND status = 'tersedia'`,
    [id, pemilikId, d.nama, d.deskripsi, d.kerusakan, d.ukuran, d.harga, d.foto],
  );
  return rowCount === 1;
}

export async function hapus(id, pemilikId) {
  const { rowCount } = await pool.query(
    `DELETE FROM pakaian_rusak WHERE id = $1 AND pemilik_id = $2 AND status = 'tersedia'`,
    [id, pemilikId],
  );
  return rowCount === 1;
}
