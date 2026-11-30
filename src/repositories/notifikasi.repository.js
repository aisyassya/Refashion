import pool from '../db/pool.js';

// `db` bisa diisi client transaksi supaya notifikasi ikut dalam transaksi yang sama
export async function tambah({ penggunaId, judul, pesan, tautan = null }, db = pool) {
  await db.query(
    `INSERT INTO notifikasi (pengguna_id, judul, pesan, tautan) VALUES ($1, $2, $3, $4)`,
    [penggunaId, judul, pesan, tautan],
  );
}

export async function daftar(penggunaId) {
  const { rows } = await pool.query(
    `SELECT id, judul, pesan, tautan, dibaca, dibuat_pada FROM notifikasi
     WHERE pengguna_id = $1 ORDER BY dibuat_pada DESC, id DESC LIMIT 50`,
    [penggunaId],
  );
  return rows;
}

export async function tandai(id, penggunaId) {
  const { rowCount } = await pool.query(
    `UPDATE notifikasi SET dibaca = TRUE WHERE id = $1 AND pengguna_id = $2`,
    [id, penggunaId],
  );
  return rowCount === 1;
}

export async function tandaiSemua(penggunaId) {
  await pool.query(
    `UPDATE notifikasi SET dibaca = TRUE WHERE pengguna_id = $1 AND dibaca = FALSE`,
    [penggunaId],
  );
}
