import pool from '../db/pool.js';

export async function daftarPortofolioByPenjahitId(penjahitId) {
  const { rows } = await pool.query(
    `
    SELECT
      id,
      penjahit_id,
      judul,
      kategori,
      deskripsi,
      foto_url,
      tahun_karya,
      dibuat_pada,
      diperbarui_pada
    FROM portofolio_penjahit
    WHERE penjahit_id = $1
    ORDER BY tahun_karya DESC NULLS LAST, dibuat_pada DESC, id DESC
    `,
    [penjahitId],
  );
  return rows;
}

export async function detailPortofolioById(id) {
  const { rows } = await pool.query(
    `
    SELECT
      id,
      penjahit_id,
      judul,
      kategori,
      deskripsi,
      foto_url,
      tahun_karya,
      dibuat_pada,
      diperbarui_pada
    FROM portofolio_penjahit
    WHERE id = $1
    `,
    [id],
  );
  return rows[0] || null;
}

export async function buatPortofolio({
  penjahitId,
  judul,
  kategori = 'upcycling',
  deskripsi,
  fotoUrl = null,
  tahunKarya = null,
}) {
  const { rows } = await pool.query(
    `
    INSERT INTO portofolio_penjahit (
      penjahit_id,
      judul,
      kategori,
      deskripsi,
      foto_url,
      tahun_karya
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [penjahitId, judul, kategori, deskripsi, fotoUrl, tahunKarya],
  );
  return rows[0];
}

export async function hapusPortofolioById(id, penjahitId) {
  const { rows } = await pool.query(
    `
    DELETE FROM portofolio_penjahit
    WHERE id = $1 AND penjahit_id = $2
    RETURNING id
    `,
    [id, penjahitId],
  );
  return rows[0] || null;
}
