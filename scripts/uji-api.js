// Uji bagian aisyah`.
import assert from 'node:assert/strict';
import pool from '../src/db/pool.js';

const dasar = `http://127.0.0.1:${process.env.PORT || 3000}/api`;
const cap = Date.now();
const email = (nama) => `uji-${nama}-${cap}@contoh.test`;
const foto = `data:image/jpeg;base64,${Buffer.from([255, 216, 255, 217]).toString('base64')}`;
let gagal = 0;

async function minta(method, url, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const r = await fetch(dasar + url, { method, headers, body: body && JSON.stringify(body) });
  const data = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
  return { status: r.status, data };
}

async function uji(nama, jalankan) {
  try {
    await jalankan();
    console.log(`LULUS  ${nama}`);
  } catch (error) {
    gagal += 1;
    console.log(`GAGAL  ${nama}\n       ${error.message.split('\n').join('\n       ')}`);
  }
}

const cek = (hasil, status) =>
  assert.equal(hasil.status, status, `status ${hasil.status}, harusnya ${status}. ${hasil.data?.pesan ?? ''}`);

const akun = {};
let idPakaian;
const pakaian = { nama: 'Kemeja uji', deskripsi: 'Kemeja katun untuk pengujian', kerusakan: 'Sobek', ukuran: 'M', harga: 5000, foto };

try {
  await uji('Server dan database terhubung', async () => cek(await minta('GET', '/health'), 200));

  await uji('Daftar pembeli, pembeli kedua, dan penjahit', async () => {
    for (const [kunci, peran] of [['pembeli', 'pembeli'], ['lain', 'pembeli'], ['penjahit', 'penjahit']]) {
      const h = await minta('POST', '/auth/daftar', { body: { nama: `Uji ${kunci}`, email: email(kunci), password: 'rahasia123', peran } });
      cek(h, 201);
      assert.ok(!('password_hash' in h.data.pengguna), 'password_hash tidak boleh dikirim');
      akun[kunci] = h.data.token;
    }
  });

  await uji('Email ganda dan password salah ditolak', async () => {
    cek(await minta('POST', '/auth/daftar', { body: { nama: 'Uji', email: email('pembeli'), password: 'rahasia123', peran: 'pembeli' } }), 409);
    cek(await minta('POST', '/auth/masuk', { body: { email: email('pembeli'), password: 'salah-sekali' } }), 401);
  });

  await uji('Masuk dengan password benar', async () =>
    cek(await minta('POST', '/auth/masuk', { body: { email: email('pembeli'), password: 'rahasia123' } }), 200));

  await uji('Halaman terlindungi menolak tamu dan peran yang salah', async () => {
    cek(await minta('GET', '/auth/saya'), 401);
    cek(await minta('GET', '/dashboard/penjahit', { token: akun.pembeli }), 403);
  });

  await uji('Edit profil', async () => {
    const h = await minta('PUT', '/profil', { token: akun.pembeli, body: { nama: 'Uji Baru', no_hp: '081234567890', alamat: 'Jalan Uji' } });
    cek(h, 200);
    assert.equal(h.data.pengguna.nama, 'Uji Baru');
    cek(await minta('PUT', '/profil', { token: akun.pembeli, body: { nama: 'Uji', no_hp: 'abc' } }), 400);
  });

  await uji('Penjahit tidak bisa menambah pakaian', async () =>
    cek(await minta('POST', '/pakaian-rusak', { token: akun.penjahit, body: pakaian }), 403));

  await uji('Tambah pakaian dengan foto', async () => {
    const h = await minta('POST', '/pakaian-rusak', { token: akun.pembeli, body: pakaian });
    cek(h, 201);
    idPakaian = h.data.pakaian.id;
    cek(await minta('GET', `/pakaian-rusak/${idPakaian}/foto`), 200);
  });

  await uji('Daftar, pencarian, detail, dan pakaian saya', async () => {
    const h = await minta('GET', '/pakaian-rusak?cari=Kemeja%20uji');
    cek(h, 200);
    assert.ok(h.data.pakaian.some((p) => p.id === idPakaian), 'pakaian tidak muncul di pencarian');
    cek(await minta('GET', `/pakaian-rusak/${idPakaian}`), 200);
    cek(await minta('GET', '/pakaian-rusak/saya', { token: akun.pembeli }), 200);
  });

  await uji('Pengguna lain tidak bisa mengubah atau menghapus', async () => {
    cek(await minta('PUT', `/pakaian-rusak/${idPakaian}`, { token: akun.lain, body: pakaian }), 403);
    cek(await minta('DELETE', `/pakaian-rusak/${idPakaian}`, { token: akun.lain }), 403);
  });

  await uji('Edit pakaian tanpa mengganti foto', async () => {
    const h = await minta('PUT', `/pakaian-rusak/${idPakaian}`, { token: akun.pembeli, body: { ...pakaian, nama: 'Kemeja diubah', foto: null } });
    cek(h, 200);
    assert.equal(h.data.pakaian.nama, 'Kemeja diubah');
    assert.ok(h.data.pakaian.foto_url, 'foto lama hilang');
  });

  await uji('Dashboard pembeli dan penjahit', async () => {
    const h = await minta('GET', '/dashboard/pembeli', { token: akun.pembeli });
    cek(h, 200);
    assert.equal(h.data.pakaian.tersedia, 1);
    cek(await minta('GET', '/dashboard/penjahit', { token: akun.penjahit }), 200);
  });

  await uji('Notifikasi: tampil, privat, dan bisa ditandai dibaca', async () => {
    const h = await minta('GET', '/notifikasi', { token: akun.pembeli });
    cek(h, 200);
    assert.equal(h.data.belumDibaca, 2);
    const id = h.data.notifikasi[0].id;
    cek(await minta('PATCH', `/notifikasi/${id}/baca`, { token: akun.lain }), 404);
    cek(await minta('PATCH', `/notifikasi/${id}/baca`, { token: akun.pembeli }), 200);
    cek(await minta('PATCH', '/notifikasi/baca-semua', { token: akun.pembeli }), 200);
    assert.equal((await minta('GET', '/notifikasi/jumlah', { token: akun.pembeli })).data.belumDibaca, 0);
  });

  await uji('Hapus pakaian', async () => {
    cek(await minta('DELETE', `/pakaian-rusak/${idPakaian}`, { token: akun.pembeli }), 200);
    cek(await minta('GET', `/pakaian-rusak/${idPakaian}`), 404);
  });
} finally {
  // Hanya menghapus akun uji yang dibuat pada percobaan ini
  await pool.query('DELETE FROM pengguna WHERE email = ANY($1)', [['pembeli', 'lain', 'penjahit'].map(email)]);
  await pool.end();
}

console.log(gagal ? `\n${gagal} pengujian GAGAL` : '\nSemua pengujian LULUS');
process.exitCode = gagal ? 1 : 0;
