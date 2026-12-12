import app from './src/app.js';
import pool from './src/db/pool.js';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT wajib bilangan bulat 1-65535.');
}

const host = process.env.HOST ?? '0.0.0.0';

const server = app.listen(port, host, () => {
  console.log(`API ReFashion berjalan di ${host}:${port}`);
});

server.on('error', (error) => {
  console.error('Server gagal berjalan:', error.code);
  process.exitCode = 1;
  pool.end();
});

let menutup = false;
function tutupServer() {
  if (menutup) return;
  menutup = true;
  const batas = setTimeout(() => process.exit(1), 10000);
  batas.unref();
  server.close(async () => {
    try {
      await pool.end();
      process.exit(0);
    } catch {
      process.exit(1);
    }
  });
}

process.on('SIGINT', tutupServer);
process.on('SIGTERM', tutupServer);
