process.env.NODE_ENV = 'production';
process.env.HOST = '127.0.0.1';
process.env.TRUST_PROXY_HOPS = '0';

const alamat = process.env.DATABASE_URL ?? '';
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(alamat)) {
  console.error('start:local hanya untuk database lokal. Hosting memakai npm start.');
  process.exitCode = 1;
} else {
  await import('../server.js');
}
