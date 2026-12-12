import pool from '../db/pool.js';

const KOLOM_PRODUK = `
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
  p.dibuat_pada,
  p.diperbarui_pada,
  u.nama AS nama_penjahit,
  NULL::text AS kota_penjahit
`;

export async function daftarSemua({ cari = '', kategori = '' } = {}) {
  const syarat = [`p.status = 'tersedia'`, `p.stok > 0`];
  const nilai = [];

  if (cari) {
    nilai.push(`%${cari}%`);
    syarat.push(
      `(p.nama ILIKE $${nilai.length} OR p.deskripsi ILIKE $${nilai.length} OR COALESCE(p.bahan_asal, '') ILIKE $${nilai.length})`,
    );
  }

  if (kategori) {
    nilai.push(kategori);
    syarat.push(`p.kategori = $${nilai.length}`);
  }

  const sql = `
    SELECT ${KOLOM_PRODUK}
    FROM produk_upcycling p
    JOIN pengguna u ON u.id = p.penjahit_id
    WHERE ${syarat.join(' AND ')}
    ORDER BY p.dibuat_pada DESC, p.id DESC
  `;

  const { rows } = await pool.query(sql, nilai);
  return rows;
}

export async function daftarByPenjahit(penjahitId) {
  const { rows } = await pool.query(
    `
    SELECT ${KOLOM_PRODUK}
    FROM produk_upcycling p
    JOIN pengguna u ON u.id = p.penjahit_id
    WHERE p.penjahit_id = $1
    ORDER BY p.dibuat_pada DESC, p.id DESC
    `,
    [penjahitId],
  );
  return rows;
}

export async function cariById(id) {
  const { rows } = await pool.query(
    `
    SELECT ${KOLOM_PRODUK}
    FROM produk_upcycling p
    JOIN pengguna u ON u.id = p.penjahit_id
    WHERE p.id = $1
    `,
    [id],
  );
  return rows[0] || null;
}

export async function ambilFoto(id) {
  const { rows } = await pool.query(
    `
    SELECT foto, foto_mime
    FROM produk_upcycling
    WHERE id = $1
    `,
    [id],
  );
  return rows[0] || null;
}

export async function buat({
  penjahitId,
  nama,
  deskripsi,
  kategori,
  ukuran,
  bahanAsal,
  harga,
  stok,
  foto,
  fotoMime,
}) {
  const { rows } = await pool.query(
    `
    INSERT INTO produk_upcycling (
      penjahit_id,
      nama,
      deskripsi,
      kategori,
      ukuran,
      bahan_asal,
      harga,
      stok,
      status,
      foto,
      foto_mime
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'tersedia', $9, $10)
    RETURNING id
    `,
    [
      penjahitId,
      nama,
      deskripsi,
      kategori,
      ukuran,
      bahanAsal,
      harga,
      stok,
      foto ?? null,
      fotoMime ?? null,
    ],
  );
  return cariById(rows[0].id);
}

export async function perbarui(
  id,
  {
    nama,
    deskripsi,
    kategori,
    ukuran,
    bahanAsal,
    harga,
    stok,
    status,
    foto,
    fotoMime,
    gantiFoto = false,
  },
) {
  const params = [
    nama,
    deskripsi,
    kategori,
    ukuran,
    bahanAsal,
    harga,
    stok,
    status,
    id,
  ];

  let bagianFoto = '';
  if (gantiFoto) {
    params.push(foto ?? null, fotoMime ?? null);
    bagianFoto = `, foto = $10, foto_mime = $11`;
  }

  const { rowCount } = await pool.query(
    `
    UPDATE produk_upcycling
    SET
      nama = $1,
      deskripsi = $2,
      kategori = $3,
      ukuran = $4,
      bahan_asal = $5,
      harga = $6,
      stok = $7,
      status = $8,
      diperbarui_pada = NOW()
      ${bagianFoto}
    WHERE id = $9
    `,
    params,
  );

  if (rowCount === 0) return null;
  return cariById(id);
}

export async function sesuaikanStok(id, selisih) {
  const { rows } = await pool.query(
    `
    UPDATE produk_upcycling
    SET
      stok = stok + $2,
      status = CASE
        WHEN status = 'arsip' THEN 'arsip'
        WHEN stok + $2 = 0 THEN 'habis'
        WHEN stok + $2 > 0 AND status = 'habis' THEN 'tersedia'
        ELSE status
      END,
      diperbarui_pada = NOW()
    WHERE id = $1
      AND (stok + $2) >= 0
    RETURNING id
    `,
    [id, selisih],
  );

  if (!rows[0]) return null;
  return cariById(rows[0].id);
}

export async function hapus(id) {
  const { rowCount } = await pool.query(
    `DELETE FROM produk_upcycling WHERE id = $1`,
    [id],
  );
  return rowCount > 0;
}
