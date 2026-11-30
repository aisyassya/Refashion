import pool from '../db/pool.js';

export async function cekKesehatan(req, res) {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'terhubung' });
}
