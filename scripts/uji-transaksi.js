// Uji alur transaksi: keranjang, checkout, status pesanan, stok, dan notifikasi.
// Jalankan setelah server hidup: npm run test:transaksi
import assert from 'node:assert/strict';
import pool from '../src/db/pool.js';

const dasar = `http://127.0.0.1:${process.env.PORT || 3000}/api`;
const cap = Date.now();
const email = (nama) => `trx-${nama}-${cap}@contoh.test`;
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
const cek = (h, status) =>
  assert.equal(h.status, status, `status ${h.status}, harusnya ${status}. ${h.data?.pesan ?? ''}`);

const akun = {};
const id = {};
const dataPakaian = (nama) => ({ nama, deskripsi: 'Pakaian untuk pengujian transaksi', kerusakan: 'Sobek', ukuran: 'M', harga: 8000, foto });
const alamat = { alamat_pengiriman: 'Jalan Uji No. 1, Padang', metode_pembayaran: 'transfer_bank' };
const dataJasa = (tambahan = {}) => ({
  layanan_id: id.layanan, jumlah: 1, catatan_permintaan: 'Tolong tambal bagian lutut', foto,
  metode_pengantaran: 'antar_toko', metode_pembayaran: 'qris', ...tambahan,
});
const notifBaru = async (token) => (await minta('GET', '/notifikasi', { token })).data.notifikasi;

try {
  await uji('Daftar pemilik, dua penjahit, dan pembeli', async () => {
    for (const [kunci, peran] of [['pemilik', 'pembeli'], ['pembeli', 'pembeli'], ['jahitA', 'penjahit'], ['jahitB', 'penjahit']]) {
      const h = await minta('POST', '/auth/daftar', { body: { nama: `Trx ${kunci}`, email: email(kunci), password: 'rahasia123', peran } });
      cek(h, 201);
      akun[kunci] = h.data.token;
      id[kunci] = h.data.pengguna.id;
    }
  });

  // ---------- pakaian rusak
  await uji('Pakaian rusak: keranjang hanya untuk penjahit', async () => {
    const p = await minta('POST', '/pakaian-rusak', { token: akun.pemilik, body: dataPakaian('Kemeja trx 1') });
    cek(p, 201);
    id.pakaian1 = p.data.pakaian.id;
    cek(await minta('GET', '/transaksi-pakaian/keranjang', { token: akun.pembeli }), 403);
    cek(await minta('GET', '/transaksi-pakaian/keranjang'), 401);
  });

  await uji('Pakaian rusak: masuk keranjang, tidak boleh dobel, checkout membuat pesanan', async () => {
    cek(await minta('POST', '/transaksi-pakaian/keranjang', { token: akun.jahitA, body: { pakaian_id: id.pakaian1 } }), 201);
    cek(await minta('POST', '/transaksi-pakaian/keranjang', { token: akun.jahitA, body: { pakaian_id: id.pakaian1 } }), 400);
    const k = await minta('GET', '/transaksi-pakaian/keranjang', { token: akun.jahitA });
    assert.equal(k.data.jumlah_item, 1);
    const c = await minta('POST', '/transaksi-pakaian/checkout', { token: akun.jahitA, body: alamat });
    cek(c, 201);
    id.pesanan1 = c.data.pesanan[0].id;
    const sesudah = await minta('GET', '/transaksi-pakaian/keranjang', { token: akun.jahitA });
    assert.equal(sesudah.data.jumlah_item, 0, 'keranjang harus kosong setelah checkout');
    assert.equal((await minta('GET', `/pakaian-rusak/${id.pakaian1}`)).data.pakaian.status, 'terjual');
  });

  await uji('Pakaian rusak: pemilik mendapat notifikasi pesanan baru', async () => {
    const n = await notifBaru(akun.pemilik);
    assert.ok(n.some((x) => x.judul.includes('dipesan')), 'notifikasi pesanan tidak ada');
  });

  await uji('Pakaian rusak: pakaian terjual tidak bisa dibeli penjahit lain', async () => {
    cek(await minta('POST', '/transaksi-pakaian/beli-langsung', { token: akun.jahitB, body: { pakaian_id: id.pakaian1, ...alamat } }), 400);
  });

  await uji('Pakaian rusak: alur status dijaga per peran', async () => {
    const ubah = (token, status) => minta('PATCH', `/transaksi-pakaian/pesanan/${id.pesanan1}/status`, { token, body: { status_pesanan: status } });
    cek(await ubah(akun.jahitB, 'diproses'), 403);   // orang luar
    cek(await ubah(akun.jahitA, 'selesai'), 403);    // belum dikirim
    cek(await ubah(akun.jahitA, 'dikirim'), 403);    // pembeli tidak mengirim
    cek(await ubah(akun.pemilik, 'diproses'), 200);
    cek(await ubah(akun.pemilik, 'selesai'), 403);   // pemilik tidak menyelesaikan
    cek(await ubah(akun.pemilik, 'dikirim'), 200);
    cek(await ubah(akun.jahitA, 'dibatalkan'), 403); // sudah dikirim
    cek(await ubah(akun.jahitA, 'selesai'), 200);
    cek(await ubah(akun.pemilik, 'dibatalkan'), 409); // sudah final
    const n = await notifBaru(akun.jahitA);
    assert.ok(n.some((x) => x.judul.includes('Status pesanan')), 'penjahit tidak diberi tahu perubahan status');
  });

  await uji('Pakaian rusak: pembatalan mengembalikan pakaian ke katalog', async () => {
    const p = await minta('POST', '/pakaian-rusak', { token: akun.pemilik, body: dataPakaian('Kemeja trx 2') });
    id.pakaian2 = p.data.pakaian.id;
    const b = await minta('POST', '/transaksi-pakaian/beli-langsung', { token: akun.jahitA, body: { pakaian_id: id.pakaian2, ...alamat } });
    cek(b, 201);
    cek(await minta('PATCH', `/transaksi-pakaian/pesanan/${b.data.pesanan.id}/status`, { token: akun.jahitA, body: { status_pesanan: 'dibatalkan' } }), 200);
    assert.equal((await minta('GET', `/pakaian-rusak/${id.pakaian2}`)).data.pakaian.status, 'tersedia');
  });

  // ---------- produk upcycling (dibuat langsung ke database)
  const buatProduk = async (nama, stok) => {
    const { rows } = await pool.query(
      `INSERT INTO produk_upcycling (penjahit_id, nama, deskripsi, kategori, harga, stok) VALUES ($1,$2,'Produk uji transaksi','atasan',50000,$3) RETURNING id`,
      [id.jahitA, nama, stok],
    );
    return rows[0].id;
  };

  await uji('Upcycling: keranjang hanya untuk pembeli', async () => {
    id.produk1 = await buatProduk('Tote uji 1', 3);
    cek(await minta('GET', '/produk-upcycling/keranjang', { token: akun.jahitB }), 403);
    cek(await minta('POST', '/produk-upcycling/keranjang', { token: akun.pembeli, body: { produk_id: id.produk1, jumlah: 1 } }), 201);
    cek(await minta('POST', '/produk-upcycling/keranjang', { token: akun.jahitA, body: { produk_id: id.produk1 } }), 403);
  });

  await uji('Upcycling: jumlah melebihi stok ditolak dan jumlah lama tetap', async () => {
    const k = await minta('GET', '/produk-upcycling/keranjang', { token: akun.pembeli });
    const itemId = k.data.items[0].id;
    cek(await minta('PATCH', `/produk-upcycling/keranjang/${itemId}`, { token: akun.pembeli, body: { jumlah: 99 } }), 400);
    const lagi = await minta('GET', '/produk-upcycling/keranjang', { token: akun.pembeli });
    assert.equal(lagi.data.items[0].jumlah, 1, 'jumlah tidak boleh berubah saat ditolak');
    cek(await minta('PATCH', `/produk-upcycling/keranjang/${itemId}`, { token: akun.pembeli, body: { jumlah: 2 } }), 200);
  });

  await uji('Upcycling: stok kurang saat checkout menjawab 400 (bukan 500)', async () => {
    await pool.query('UPDATE produk_upcycling SET stok = 1 WHERE id = $1', [id.produk1]);
    cek(await minta('POST', '/produk-upcycling/checkout', { token: akun.pembeli, body: { ...alamat, metode_pembayaran: 'qris' } }), 400);
    await pool.query('UPDATE produk_upcycling SET stok = 3 WHERE id = $1', [id.produk1]);
  });

  await uji('Upcycling: checkout mengurangi stok dan memberi tahu penjahit', async () => {
    const c = await minta('POST', '/produk-upcycling/checkout', { token: akun.pembeli, body: { ...alamat, metode_pembayaran: 'qris' } });
    cek(c, 201);
    id.pesananUp = c.data.pesanan[0].id;
    const { rows } = await pool.query('SELECT stok FROM produk_upcycling WHERE id = $1', [id.produk1]);
    assert.equal(rows[0].stok, 1, 'stok harus berkurang 2');
    assert.ok((await notifBaru(akun.jahitA)).some((x) => x.judul.includes('upcycling baru')));
    cek(await minta('POST', '/produk-upcycling/checkout', { token: akun.pembeli, body: alamat }), 400); // keranjang kosong
  });

  await uji('Upcycling: alur status dijaga per peran', async () => {
    const ubah = (token, status, extra = {}) => minta('PATCH', `/produk-upcycling/pesanan/${id.pesananUp}/status`, { token, body: { status_pesanan: status, ...extra } });
    cek(await ubah(akun.jahitB, 'dikonfirmasi'), 403);
    cek(await ubah(akun.jahitA, 'selesai'), 403);
    cek(await ubah(akun.jahitA, 'dikirim'), 403);   // harus dikonfirmasi dulu
    cek(await ubah(akun.jahitA, 'dikonfirmasi'), 200);
    cek(await ubah(akun.jahitA, 'dikirim', { no_resi: 'RESI123' }), 200);
    cek(await ubah(akun.jahitA, 'dibatalkan'), 403); // sudah dikirim
    cek(await ubah(akun.pembeli, 'selesai'), 200);
    cek(await ubah(akun.jahitA, 'dibatalkan'), 409); // sudah final
    assert.ok((await notifBaru(akun.pembeli)).some((x) => x.judul.includes('Status pesanan')));
  });

  await uji('Upcycling: pembatalan mengembalikan stok', async () => {
    cek(await minta('POST', '/produk-upcycling/keranjang', { token: akun.pembeli, body: { produk_id: id.produk1, jumlah: 1 } }), 201);
    const c = await minta('POST', '/produk-upcycling/checkout', { token: akun.pembeli, body: { ...alamat, metode_pembayaran: 'cod' } });
    cek(c, 201);
    let { rows } = await pool.query('SELECT stok, status FROM produk_upcycling WHERE id = $1', [id.produk1]);
    assert.equal(rows[0].stok, 0);
    assert.equal(rows[0].status, 'habis');
    cek(await minta('PATCH', `/produk-upcycling/pesanan/${c.data.pesanan[0].id}/status`, { token: akun.pembeli, body: { status_pesanan: 'dibatalkan' } }), 200);
    ({ rows } = await pool.query('SELECT stok, status FROM produk_upcycling WHERE id = $1', [id.produk1]));
    assert.equal(rows[0].stok, 1);
    assert.equal(rows[0].status, 'tersedia');
  });

  await uji('Upcycling: pembayaran COD dikonfirmasi penjahit, bukan pembeli', async () => {
    const { rows } = await pool.query("SELECT id FROM pesanan_upcycling WHERE pembeli_id = $1 AND metode_pembayaran = 'cod' LIMIT 1", [id.pembeli]);
    // pesanan COD sudah dibatalkan di uji sebelumnya, jadi harus ditolak 409
    cek(await minta('PATCH', `/produk-upcycling/pesanan/${rows[0].id}/pembayaran`, { token: akun.jahitA, body: { status_pembayaran: 'dibayar' } }), 409);
  });

  // ---------- layanan jahit
  await uji('Layanan jahit: penjahit membuat, mengubah, dan menonaktifkan layanan', async () => {
    const isi = { nama_layanan: 'Tambal jeans', deskripsi: 'Menambal jeans yang robek', kategori: 'perbaikan', estimasi_hari: 2, harga_mulai: 25000 };
    cek(await minta('POST', '/layanan-jahit', { token: akun.pembeli, body: isi }), 403);
    const b = await minta('POST', '/layanan-jahit', { token: akun.jahitB, body: isi });
    cek(b, 201);
    id.layanan = b.data.layanan.id;
    cek(await minta('POST', '/layanan-jahit', { token: akun.jahitB, body: { ...isi, nama_layanan: 'x' } }), 400);
    cek(await minta('PUT', `/layanan-jahit/${id.layanan}`, { token: akun.jahitA, body: isi }), 404); // bukan miliknya
    const u = await minta('PUT', `/layanan-jahit/${id.layanan}`, { token: akun.jahitB, body: { ...isi, harga_mulai: 30000 } });
    cek(u, 200);
    assert.equal(u.data.layanan.harga_mulai, 30000);
    const saya = await minta('GET', '/layanan-jahit/saya', { token: akun.jahitB });
    assert.ok(saya.data.layanan.some((l) => l.id === id.layanan));
    cek(await minta('GET', '/layanan-jahit/saya', { token: akun.pembeli }), 403);
    cek(await minta('PUT', `/layanan-jahit/${id.layanan}`, { token: akun.jahitB, body: { ...isi, status: 'nonaktif' } }), 200);
    const publik = await minta('GET', '/layanan-jahit');
    assert.ok(!publik.data.layanan.some((l) => l.id === id.layanan), 'layanan nonaktif tidak boleh tampil di publik');
    cek(await minta('PUT', `/layanan-jahit/${id.layanan}`, { token: akun.jahitB, body: { ...isi, status: 'aktif' } }), 200);
  });

  await uji('Layanan jahit: layanan yang sudah dipesan tidak bisa dihapus', async () => {
    const pesan = await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa() });
    cek(pesan, 201);
    cek(await minta('DELETE', `/layanan-jahit/${id.layanan}`, { token: akun.jahitA }), 404);
    cek(await minta('DELETE', `/layanan-jahit/${id.layanan}`, { token: akun.jahitB }), 409);
    const kosong = await minta('POST', '/layanan-jahit', { token: akun.jahitB, body: { nama_layanan: 'Layanan sementara', deskripsi: 'Hanya untuk uji hapus', harga_mulai: 1000 } });
    cek(await minta('DELETE', `/layanan-jahit/${kosong.data.layanan.id}`, { token: akun.jahitB }), 200);
  });

  await uji('Jasa jahit: foto, pengantaran, dan pembayaran divalidasi', async () => {
    const tanpaFoto = dataJasa(); delete tanpaFoto.foto;
    cek(await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: tanpaFoto }), 400);
    cek(await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa({ foto: 'data:image/png;base64,AAAA' }) }), 400);
    cek(await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa({ metode_pengantaran: 'kurir' }) }), 400);
    cek(await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa({ metode_pengantaran: 'driver' }) }), 400);
    cek(await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa({ metode_pembayaran: 'bitcoin' }) }), 400);
    cek(await minta('POST', '/pesanan-jasa', { token: akun.jahitA, body: dataJasa() }), 403);
  });

  await uji('Jasa jahit: harga tetap, driver, foto hanya untuk dua pihak, penjahit dinotifikasi', async () => {
    const h = await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa({ jumlah: 3, metode_pengantaran: 'driver', alamat_jemput: 'Jalan Mawar No. 5, Padang', metode_pembayaran: 'cod' }) });
    cek(h, 201);
    const p = h.data.pesanan;
    id.jasa = p.id;
    assert.equal(p.total_harga, p.harga_layanan * 3, 'total = harga layanan x jumlah');
    assert.equal(p.metode_pengantaran, 'driver');
    assert.equal(p.status_pembayaran, 'menunggu_pembayaran');
    assert.equal(p.ada_foto, true);
    assert.equal(p.foto_barang, undefined, 'foto tidak boleh ikut di daftar');
    const foto1 = await fetch(`${dasar}/pesanan-jasa/${p.id}/foto`, { headers: { Authorization: `Bearer ${akun.pembeli}` } });
    assert.equal(foto1.status, 200);
    assert.equal(foto1.headers.get('content-type'), 'image/jpeg');
    cek(await minta('GET', `/pesanan-jasa/${p.id}/foto`, { token: akun.jahitA }), 403);
    assert.ok((await notifBaru(akun.jahitB)).some((n) => n.judul === 'Pesanan jasa jahit baru'));
  });

  await uji('Jasa jahit: alur status per peran dan pembayaran', async () => {
    const ubah = (token, status) => minta('PATCH', `/pesanan-jasa/${id.jasa}/status`, { token, body: { status } });
    cek(await ubah(akun.jahitB, 'selesai'), 400);
    cek(await ubah(akun.jahitA, 'diterima'), 403);
    cek(await ubah(akun.jahitB, 'diterima'), 200);
    cek(await ubah(akun.pembeli, 'selesai'), 400);
    const bayar = (token) => minta('PATCH', `/pesanan-jasa/${id.jasa}/pembayaran`, { token, body: { status_pembayaran: 'dibayar' } });
    cek(await bayar(akun.pembeli), 403); // COD: hanya penjahit
    cek(await bayar(akun.jahitA), 403);
    const lunas = await bayar(akun.jahitB);
    cek(lunas, 200);
    assert.equal(lunas.data.pesanan.status_pembayaran, 'dibayar');
    cek(await bayar(akun.jahitB), 409);
    cek(await ubah(akun.jahitB, 'dikerjakan'), 200);
    cek(await ubah(akun.jahitB, 'selesai'), 200);
    cek(await ubah(akun.jahitB, 'dikerjakan'), 409);
  });

  await uji('Jasa jahit: pembeli bisa membatalkan sebelum dikerjakan', async () => {
    const h = await minta('POST', '/pesanan-jasa', { token: akun.pembeli, body: dataJasa() });
    cek(h, 201);
    const batal = await minta('PATCH', `/pesanan-jasa/${h.data.pesanan.id}/status`, { token: akun.pembeli, body: { status: 'dibatalkan' } });
    cek(batal, 200);
    cek(await minta('PATCH', `/pesanan-jasa/${h.data.pesanan.id}/status`, { token: akun.pembeli, body: { status: 'dibatalkan' } }), 409);
  });

  await uji('Portofolio: penjahit mengunggah foto karya', async () => {
    const buat = (token, body) => minta('POST', '/portofolio-penjahit', { token, body });
    const data = { judul: 'Tas dari jeans bekas', deskripsi: 'Dibuat dari tiga celana jeans', kategori: 'upcycling', tahun_karya: 2026, foto_url: foto };
    cek(await buat(akun.pembeli, data), 403);
    cek(await buat(akun.jahitB, { ...data, foto_url: 'data:image/jpeg;base64,AAAA' }), 400);
    const ok = await buat(akun.jahitB, data);
    cek(ok, 201);
    const daftar = await minta('GET', `/portofolio-penjahit/penjahit/${id.jahitB}`);
    assert.equal(daftar.data.portofolio.length, 1);
    cek(await minta('DELETE', `/portofolio-penjahit/${ok.data.portofolio.id}`, { token: akun.jahitA }), 404);
    cek(await minta('DELETE', `/portofolio-penjahit/${ok.data.portofolio.id}`, { token: akun.jahitB }), 200);
  });

  await uji('Dashboard: ringkasan penjualan dan pembelian dipisah', async () => {
    const total = (k) => k.selesai + k.berjalan;
    const ambil = async (kunci, jalur) => {
      const h = await minta('GET', jalur, { token: akun[kunci] });
      cek(h, 200);
      assert.equal(h.data.keuangan.penjualan.bulanan.length, 6, 'harus ada 6 bulan');
      assert.equal(h.data.keuangan.pembelian.bulanan.length, 6, 'harus ada 6 bulan');
      return h.data.keuangan;
    };
    const pemilik = await ambil('pemilik', '/dashboard/pembeli');
    const jahitA = await ambil('jahitA', '/dashboard/penjahit');
    const jahitB = await ambil('jahitB', '/dashboard/penjahit');
    const pembeli = await ambil('pembeli', '/dashboard/pembeli');
    assert.ok(total(pemilik.penjualan) > 0, 'pemilik pakaian harus punya penjualan');
    assert.equal(pemilik.pembelian.jumlah, 0, 'pemilik belum membeli apa pun');
    assert.ok(total(jahitA.pembelian) > 0, 'penjahit pembeli pakaian harus punya pembelian');
    assert.ok(total(jahitB.penjualan) > 0, 'penjahit jasa harus punya penjualan');
    assert.ok(jahitB.penjualan.sumber.some((x) => x.sumber === 'Jasa jahit'));
    assert.ok(jahitB.penjualan.selesai > 0, 'jasa yang selesai masuk penjualan selesai');
    assert.ok(total(pembeli.pembelian) > 0, 'pemesan jasa harus punya pembelian');
    assert.equal(jahitB.selisih, jahitB.penjualan.selesai - jahitB.pembelian.selesai);
    cek(await minta('GET', '/dashboard/penjahit', { token: akun.pembeli }), 403);
  });
} finally {
  const pakai = Object.values(id).filter((v) => Number.isInteger(v) && v > 0);
  const ids = ['pemilik', 'pembeli', 'jahitA', 'jahitB'].map((k) => id[k]).filter(Boolean);
  if (ids.length) {
    await pool.query('DELETE FROM layanan_jahit WHERE penjahit_id = ANY($1)', [ids]);
    await pool.query('DELETE FROM portofolio_penjahit WHERE penjahit_id = ANY($1)', [ids]);
    await pool.query('DELETE FROM pesanan_pakaian WHERE penjahit_id = ANY($1) OR pemilik_id = ANY($1)', [ids]);
    await pool.query('DELETE FROM pesanan_upcycling WHERE pembeli_id = ANY($1) OR penjahit_id = ANY($1)', [ids]);
    await pool.query('DELETE FROM pengguna WHERE id = ANY($1)', [ids]);
  }
  void pakai;
  await pool.end();
}

console.log(gagal ? `\n${gagal} pengujian GAGAL` : '\nSemua pengujian transaksi LULUS');
process.exitCode = gagal ? 1 : 0;
