import pool from '../db/pool.js';


const KOLOM = `
  pj.id, pj.layanan_id, pj.pembeli_id, pj.penjahit_id, pj.jumlah,
  pj.catatan_permintaan, pj.catatan_ukuran, pj.estimasi_harga AS total_harga,
  pj.status, pj.metode_pengantaran, pj.alamat_jemput,
  pj.metode_pembayaran, pj.status_pembayaran,
  (pj.foto_barang IS NOT NULL) AS ada_foto,
  pj.dibuat_pada, pj.diperbarui_pada,
  lj.nama_layanan, lj.kategori, lj.estimasi_hari, lj.harga_mulai AS harga_layanan`;

export async function buatPesananJasa({
  layananId, pembeliId, penjahitId, jumlah = 1, catatanPermintaan, catatanUkuran = null,
  totalHarga, foto, metodePengantaran, alamatJemput = null, metodePembayaran,
}) {
  const { rows } = await pool.query(
    `
    INSERT INTO pesanan_jasa (
      layanan_id, pembeli_id, penjahit_id, jumlah, catatan_permintaan, catatan_ukuran,
      estimasi_harga, foto_barang, metode_pengantaran, alamat_jemput, metode_pembayaran
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING id
    `,
    [layananId, pembeliId, penjahitId, jumlah, catatanPermintaan, catatanUkuran,
      totalHarga, foto, metodePengantaran, alamatJemput, metodePembayaran],
  );
  return cariPesananJasaById(rows[0].id);
}

export async function daftarPesananJasaPembeli(pembeliId) {
  const { rows } = await pool.query(
    `
    SELECT ${KOLOM},
      u.nama AS nama_penjahit, u.no_hp AS no_hp_penjahit, u.alamat AS alamat_penjahit
    FROM pesanan_jasa pj
    JOIN layanan_jahit lj ON lj.id = pj.layanan_id
    JOIN pengguna u ON u.id = pj.penjahit_id
    WHERE pj.pembeli_id = $1
    ORDER BY pj.dibuat_pada DESC, pj.id DESC
    `,
    [pembeliId],
  );
  return rows;
}

export async function daftarPesananJasaPenjahit(penjahitId) {
  const { rows } = await pool.query(
    `
    SELECT ${KOLOM},
      u.nama AS nama_pembeli, u.no_hp AS no_hp_pembeli, u.alamat AS alamat_pembeli
    FROM pesanan_jasa pj
    JOIN layanan_jahit lj ON lj.id = pj.layanan_id
    JOIN pengguna u ON u.id = pj.pembeli_id
    WHERE pj.penjahit_id = $1
    ORDER BY pj.dibuat_pada DESC, pj.id DESC
    `,
    [penjahitId],
  );
  return rows;
}

export async function cariPesananJasaById(id) {
  const { rows } = await pool.query(
    `
    SELECT ${KOLOM}
    FROM pesanan_jasa pj
    JOIN layanan_jahit lj ON lj.id = pj.layanan_id
    WHERE pj.id = $1
    `,
    [id],
  );
  return rows[0] || null;
}

export async function fotoPesananJasa(id) {
  const { rows } = await pool.query(
    `SELECT foto_barang, pembeli_id, penjahit_id FROM pesanan_jasa WHERE id = $1`,
    [id],
  );
  return rows[0] || null;
}

export async function perbaruiStatusPesananJasa(id, status) {
  await pool.query(
    `UPDATE pesanan_jasa SET status = $2, diperbarui_pada = NOW() WHERE id = $1`,
    [id, status],
  );
  return cariPesananJasaById(id);
}

export async function perbaruiPembayaranPesananJasa(id, statusPembayaran) {
  await pool.query(
    `UPDATE pesanan_jasa SET status_pembayaran = $2, diperbarui_pada = NOW() WHERE id = $1`,
    [id, statusPembayaran],
  );
  return cariPesananJasaById(id);
}
