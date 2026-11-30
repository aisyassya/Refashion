import { readFile } from 'node:fs/promises';
import pool from '../src/db/pool.js';

try {
  const sql = await readFile(new URL('../database/skema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Tabel database siap.');
} finally {
  await pool.end();
}
