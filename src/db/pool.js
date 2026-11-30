import pg from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL belum diisi. Salin .env.example menjadi .env');
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export default pool;
