import pg from 'pg';

const alamat = process.env.DATABASE_URL;

if (!alamat) {
  throw new Error('DATABASE_URL belum diisi. Salin .env.example menjadi .env');
}

let host;
try {
  host = new URL(alamat).hostname;
} catch {
  throw new Error('DATABASE_URL bukan alamat yang valid.');
}

const lokal = ['localhost', '127.0.0.1', '::1'].includes(host);

if (process.env.NODE_ENV === 'production' && !lokal && !/sslmode=(require|verify-full|verify-ca)/.test(alamat)) {
  throw new Error('Database jarak jauh pada production wajib memakai ?sslmode=require di DATABASE_URL.');
}

const pool = new pg.Pool({
  connectionString: alamat,
  max: 5,
  connectionTimeoutMillis: 20000,
  idleTimeoutMillis: 10000,
});

pool.on('error', (error) => {
  console.error('Koneksi database idle bermasalah:', error.code ?? 'DB_ERROR');
});

export default pool;
