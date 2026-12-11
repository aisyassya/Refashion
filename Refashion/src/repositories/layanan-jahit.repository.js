import pool from '../db/pool.js';

export async function daftarLayananJahit({ cari = '', kategori = '', penjahitId = null } = {}) {
  const params = [];
  const kondisi = [`l.status = 'aktif'`];

  if (cari && cari.trim()) {
    params.push(`%${cari.trim()}%`);
    kondisi.push(
      `(l.nama_layanan ILIKE $${params.length} OR l.deskripsi ILIKE $${params.length} OR u.nama ILIKE $${params.length})`,
    );
  }

  if (kategori && kategori.trim()) {
    params.push(kategori.trim());
    kondisi.push(`l.kategori = $${params.length}`);
  }

  if (penjahitId) {
    params.push(penjahitId);
    kondisi.push(`l.penjahit_id = $${params.length}`);
  }

  const { rows } = await pool.query(
    `
    SELECT
      l.id,
      l.penjahit_id,
      l.nama_layanan,
      l.deskripsi,
      l.kategori,
      l.estimasi_hari,
      l.harga_mulai,
      l.status,
      l.dibuat_pada,
      u.nama AS nama_penjahit,
      u.alamat AS alamat_penjahit,
      u.no_hp AS no_hp_penjahit
    FROM layanan_jahit l
    JOIN pengguna u ON u.id = l.penjahit_id
    WHERE ${kondisi.join(' AND ')}
    ORDER BY l.dibuat_pada DESC, l.id DESC
    `,
    params,
  );

  return rows;
}

export async function detailLayananJahitById(id) {
  const { rows } = await pool.query(
    `
    SELECT
      l.id,
      l.penjahit_id,
      l.nama_layanan,
      l.deskripsi,
      l.kategori,
      l.estimasi_hari,
      l.harga_mulai,
      l.status,
      l.dibuat_pada,
      l.diperbarui_pada,
      u.nama AS nama_penjahit,
      u.alamat AS alamat_penjahit,
      u.no_hp AS no_hp_penjahit
    FROM layanan_jahit l
    JOIN pengguna u ON u.id = l.penjahit_id
    WHERE l.id = $1
    `,
    [id],
  );

  return rows[0] || null;
}

export async function daftarLayananMilikPenjahit(penjahitId) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM layanan_jahit
    WHERE penjahit_id = $1
    ORDER BY dibuat_pada DESC, id DESC
    `,
    [penjahitId],
  );
  return rows;
}

export async function buatLayananJahit({
  penjahitId,
  namaLayanan,
  deskripsi,
  kategori = 'perbaikan',
  estimasiHari = 3,
  hargaMulai,
}) {
  const { rows } = await pool.query(
    `
    INSERT INTO layanan_jahit (
      penjahit_id,
      nama_layanan,
      deskripsi,
      kategori,
      estimasi_hari,
      harga_mulai
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [penjahitId, namaLayanan, deskripsi, kategori, estimasiHari, hargaMulai],
  );
  return rows[0];
}

export async function cariLayananMilik(id, penjahitId) {
  const { rows } = await pool.query(
    `SELECT * FROM layanan_jahit WHERE id = $1 AND penjahit_id = $2`,
    [id, penjahitId],
  );
  return rows[0] || null;
}

export async function ubahLayananJahit(id, penjahitId, {
  namaLayanan, deskripsi, kategori, estimasiHari, hargaMulai, status,
}) {
  const { rows } = await pool.query(
    `
    UPDATE layanan_jahit
    SET nama_layanan = $3, deskripsi = $4, kategori = $5,
        estimasi_hari = $6, harga_mulai = $7, status = $8,
        diperbarui_pada = NOW()
    WHERE id = $1 AND penjahit_id = $2
    RETURNING *
    `,
    [id, penjahitId, namaLayanan, deskripsi, kategori, estimasiHari, hargaMulai, status],
  );
  return rows[0] || null;
}

export async function jumlahPesananLayanan(id) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS jumlah FROM pesanan_jasa WHERE layanan_id = $1`,
    [id],
  );
  return rows[0].jumlah;
}

export async function hapusLayananJahit(id, penjahitId) {
  const { rowCount } = await pool.query(
    `DELETE FROM layanan_jahit WHERE id = $1 AND penjahit_id = $2`,
    [id, penjahitId],
  );
  return rowCount > 0;
}
