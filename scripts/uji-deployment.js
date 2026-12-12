import assert from 'node:assert/strict';

let jumlah = 0;
try {
  const asal = new URL(process.argv[2] ?? 'http://127.0.0.1:3000');
  assert.equal(asal.pathname, '/', 'Gunakan alamat dasar tanpa /api.');
  assert.ok(!asal.search && !asal.hash && !asal.username && !asal.password, 'Alamat tidak boleh berisi query, hash, atau kredensial.');
  assert.ok(
    asal.protocol === 'https:' || (asal.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(asal.hostname)),
    'Alamat publik wajib HTTPS.',
  );

  const baca = (path) => fetch(new URL(path, asal), {
    headers: { Accept: 'application/json, text/html' },
    signal: AbortSignal.timeout(120000),
  });
  const lulus = (nama) => { jumlah += 1; console.log(`PASS ${nama}`); };

  let r = await baca('/healthz');
  assert.equal(r.status, 200, '/healthz');
  assert.equal((await r.json()).status, 'ok');
  lulus('/healthz');

  r = await baca('/api/health');
  assert.equal(r.status, 200, '/api/health');
  assert.match(r.headers.get('content-type') ?? '', /application\/json/);
  lulus('/api/health (database tersambung)');

  r = await baca('/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type') ?? '', /text\/html/);
  const html = await r.text();
  assert.match(html, /id="app"/);
  lulus('HTML Vue');
  const aset = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((x) => x[1]);
  assert.ok(aset.some((x) => x.endsWith('.js')), 'Aset JS tidak ditemukan di HTML. Sudah npm run build?');
  assert.ok(aset.some((x) => x.endsWith('.css')), 'Aset CSS tidak ditemukan di HTML.');
  for (const path of aset) {
    r = await baca(path);
    assert.equal(r.status, 200, path);
    assert.match(r.headers.get('content-type') ?? '', path.endsWith('.css') ? /text\/css/ : /javascript/);
  }
  lulus('aset JavaScript dan CSS');

  for (const [path, status] of [
    ['/api/tidak-ada', 404],
    ['/api/auth/saya', 401],
    ['/api/dashboard/pembeli', 401],
    ['/api/pesanan-jasa', 401],
    ['/api/transaksi-pakaian/pesanan', 401],
  ]) {
    r = await baca(path);
    assert.equal(r.status, status, path);
    assert.match(r.headers.get('content-type') ?? '', /application\/json/, path);
    lulus(`${path} menjawab ${status}`);
  }

  for (const path of ['/.env', '/server.js', '/package.json']) {
    r = await baca(path);
    const isi = await r.text();
    assert.ok(!/JWT_SECRET|DATABASE_URL|"dependencies"|app\.listen/.test(isi), `${path} membocorkan isi file`);
    lulus(`${path} tidak membocorkan file`);
  }

  r = await baca('/');
  assert.ok(r.headers.get('content-security-policy'), 'CSP belum aktif');
  assert.equal(r.headers.get('x-powered-by'), null);
  lulus('header keamanan');

  console.log(`Selesai: ${jumlah} pemeriksaan lulus. Tidak ada data ditulis.`);
} catch (error) {
  console.error(`FAIL setelah ${jumlah} pemeriksaan: ${error.message}`);
  process.exitCode = 1;
}
