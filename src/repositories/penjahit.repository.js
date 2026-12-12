import pool from '../db/pool.js';

export async function daftarPenjahit({ cari = '' } = {}) {
  const params = [];
  let whereCari = '';

  if (cari && cari.trim()) {
    params.push(`%${cari.trim()}%`);
    whereCari = `AND (u.nama ILIKE $1 OR COALESCE(u.alamat, '') ILIKE $1)`;
  }

  const { rows } = await pool.query(
    `
    SELECT
      u.id,
      u.nama,
      u.peran,
      u.no_hp,
      u.alamat,
      u.dibuat_pada,
      COUNT(p.id) FILTER (WHERE p.status = 'tersedia' AND p.stok > 0)::INTEGER AS jumlah_produk_tersedia,
      COUNT(p.id)::INTEGER AS total_produk_upcycling
    FROM pengguna u
    LEFT JOIN produk_upcycling p ON p.penjahit_id = u.id
    WHERE u.peran = 'penjahit'
    ${whereCari}
    GROUP BY u.id
    ORDER BY u.nama ASC, u.id ASC
    `,
    params,
  );

  return rows;
}

export async function detailPenjahitById(penjahitId) {
  const { rows: [penjahit] } = await pool.query(
    `
    SELECT
      u.id,
      u.nama,
      u.peran,
      u.no_hp,
      u.alamat,
      u.dibuat_pada,
      COUNT(p.id) FILTER (WHERE p.status = 'tersedia' AND p.stok > 0)::INTEGER AS jumlah_produk_tersedia,
      COUNT(p.id)::INTEGER AS total_produk_upcycling
    FROM pengguna u
    LEFT JOIN produk_upcycling p ON p.penjahit_id = u.id
    WHERE u.id = $1 AND u.peran = 'penjahit'
    GROUP BY u.id
    `,
    [penjahitId],
  );

  if (!penjahit) {
    return null;
  }

  const { rows: produk } = await pool.query(
    `
    SELECT
      p.id,
      p.penjahit_id,
      p.nama,
      p.deskripsi,
      p.kategori,
      p.ukuran,
      p.bahan_asal,
      p.harga,
      p.stok,
      p.status,
      (p.foto IS NOT NULL) AS ada_foto,
      p.dibuat_pada
    FROM produk_upcycling p
    WHERE p.penjahit_id = $1
    ORDER BY p.dibuat_pada DESC, p.id DESC
    `,
    [penjahitId],
  );

  return {
    ...penjahit,
    produk,
  };
}
