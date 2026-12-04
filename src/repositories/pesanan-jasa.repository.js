import pool from '../db/pool.js';

export async function buatPesananJasa({
  layananId,
  pembeliId,
  penjahitId,
  jumlah = 1,
  catatanPermintaan,
  catatanUkuran = null,
  estimasiHarga,
}) {
  const { rows } = await pool.query(
    `
    INSERT INTO pesanan_jasa (
      layanan_id,
      pembeli_id,
      penjahit_id,
      jumlah,
      catatan_permintaan,
      catatan_ukuran,
      estimasi_harga
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
    `,
    [
      layananId,
      pembeliId,
      penjahitId,
      jumlah,
      catatanPermintaan,
      catatanUkuran,
      estimasiHarga,
    ],
  );
  return rows[0];
}

export async function daftarPesananJasaPembeli(pembeliId) {
  const { rows } = await pool.query(
    `
    SELECT
      pj.*,
      lj.nama_layanan,
      lj.kategori,
      lj.estimasi_hari,
      u.nama AS nama_penjahit,
      u.no_hp AS no_hp_penjahit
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
    SELECT
      pj.*,
      lj.nama_layanan,
      lj.kategori,
      lj.estimasi_hari,
      u.nama AS nama_pembeli,
      u.no_hp AS no_hp_pembeli,
      u.alamat AS alamat_pembeli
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