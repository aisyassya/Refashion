import pool from '../db/pool.js';

// Kolom yang aman dikirim ke browser (tanpa password_hash)
const KOLOM = 'id, nama, email, peran, no_hp, alamat';

export async function buatPengguna({ nama, email, passwordHash, peran }) {
  const { rows } = await pool.query(
    `INSERT INTO pengguna (nama, email, password_hash, peran)
     VALUES ($1, $2, $3, $4) RETURNING ${KOLOM}`,
    [nama, email, passwordHash, peran],
  );
  return rows[0];
}

export async function cariUntukMasuk(email) {
  const { rows } = await pool.query(
    `SELECT ${KOLOM}, password_hash FROM pengguna WHERE email = $1`,
    [email],
  );
  return rows[0];
}

export async function cariById(id) {
  const { rows } = await pool.query(`SELECT ${KOLOM} FROM pengguna WHERE id = $1`, [id]);
  return rows[0];
}
