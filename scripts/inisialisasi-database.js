import { readFile } from 'node:fs/promises';
import pool from '../src/db/pool.js';

const cloud = process.argv.includes('--cloud');

try {
  const alamat = new URL(process.env.DATABASE_URL);
  const lokal = ['localhost', '127.0.0.1', '::1'].includes(alamat.hostname);

  if (cloud) {
    if (lokal) throw new Error('Mode cloud butuh DATABASE_URL milik Neon, bukan database lokal. Cek file .env.cloud.');
    if (!alamat.hostname.endsWith('.neon.tech')) throw new Error('Host database bukan milik Neon (.neon.tech). Cek file .env.cloud.');
    if (alamat.searchParams.get('sslmode') !== 'require') throw new Error('Tambahkan ?sslmode=require di akhir DATABASE_URL.');
  } else if (!lokal) {
    throw new Error('db:init hanya untuk database lokal. Untuk Neon pakai npm run db:init:cloud.');
  }

  const sql = await readFile(new URL('../database/skema.sql', import.meta.url), 'utf8');
  const klien = await pool.connect();
  try {
    await klien.query('BEGIN');
    await klien.query('SELECT pg_advisory_xact_lock(74091211)');
    await klien.query(sql);
    await klien.query('COMMIT');
  } catch (error) {
    await klien.query('ROLLBACK');
    throw error;
  } finally {
    klien.release();
  }

  const { rows } = await pool.query(
    "SELECT current_database() AS nama, (SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS jumlah_tabel",
  );
  console.log(`Tabel database siap. Database: ${rows[0].nama}, jumlah tabel: ${rows[0].jumlah_tabel}.`);
} catch (error) {
  console.error(`Inisialisasi gagal: ${error.code ?? error.message}`);
  if (error.code) console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
