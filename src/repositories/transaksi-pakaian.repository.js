import pool from '../db/pool.js';

function db(client) {
  return client || pool;
}

export async function cariPakaianRusakById(id, client) {
  const { rows } = await db(client).query(
    `SELECT pr.*,
            u.nama AS pemilik_nama,
            u.nama AS nama_pemilik
     FROM pakaian_rusak pr
     LEFT JOIN pengguna u ON u.id = pr.pemilik_id
     WHERE pr.id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function cariPakaianRusakUntukUpdate(client, id) {
  const { rows } = await db(client).query(
    `SELECT pr.*,
            u.nama AS pemilik_nama,
            u.nama AS nama_pemilik
     FROM pakaian_rusak pr
     LEFT JOIN pengguna u ON u.id = pr.pemilik_id
     WHERE pr.id = $1
     FOR UPDATE OF pr`,
    [id],
  );
  return rows[0] || null;
}

export async function ubahStatusPakaianRusak(client, id, status) {
  const { rows } = await db(client).query(
    `UPDATE pakaian_rusak
     SET status = $2
     WHERE id = $1
     RETURNING *`,
    [id, status],
  );
  return rows[0] || null;
}

export async function ambilDaftarKeranjang(penjahitId, client) {
  const { rows } = await db(client).query(
    `SELECT kp.id,
            kp.penjahit_id,
            kp.pakaian_id,
            kp.dibuat_pada,
            pr.nama,
            pr.harga,
            pr.ukuran,
            pr.kerusakan,
            pr.status,
            pr.pemilik_id,
            u.nama AS pemilik_nama,
            u.nama AS nama_pemilik
     FROM keranjang_pakaian kp
     JOIN pakaian_rusak pr ON pr.id = kp.pakaian_id
     LEFT JOIN pengguna u ON u.id = pr.pemilik_id
     WHERE kp.penjahit_id = $1
     ORDER BY kp.dibuat_pada DESC, kp.id DESC`,
    [penjahitId],
  );
  return rows;
}

export async function cekItemDiKeranjang(penjahitId, pakaianId, client) {
  const { rows } = await db(client).query(
    `SELECT id
     FROM keranjang_pakaian
     WHERE penjahit_id = $1 AND pakaian_id = $2
     LIMIT 1`,
    [penjahitId, pakaianId],
  );
  return rows.length > 0;
}

export async function tambahItemKeranjang(penjahitId, pakaianId, client) {
  const { rows } = await db(client).query(
    `INSERT INTO keranjang_pakaian (penjahit_id, pakaian_id)
     VALUES ($1, $2)
     RETURNING *`,
    [penjahitId, pakaianId],
  );
  return rows[0];
}

export async function hapusItemKeranjang(penjahitId, pakaianId, client) {
  const { rows } = await db(client).query(
    `DELETE FROM keranjang_pakaian
     WHERE penjahit_id = $1 AND pakaian_id = $2
     RETURNING id`,
    [penjahitId, pakaianId],
  );
  return rows[0] || null;
}

export async function kosongkanKeranjang(penjahitId, client) {
  await db(client).query(
    `DELETE FROM keranjang_pakaian
     WHERE penjahit_id = $1`,
    [penjahitId],
  );
}

export async function buatPesananPakaian(client, data) {
  const { rows } = await db(client).query(
    `INSERT INTO pesanan_pakaian (
       kode_pesanan,
       pakaian_id,
       penjahit_id,
       pemilik_id,
       harga,
       alamat_pengiriman,
       metode_pembayaran,
       catatan,
       status_pembayaran,
       status_pesanan
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      data.kode_pesanan,
      data.pakaian_id,
      data.penjahit_id,
      data.pemilik_id,
      data.harga,
      data.alamat_pengiriman,
      data.metode_pembayaran,
      data.catatan || null,
      data.status_pembayaran || 'dibayar',
      data.status_pesanan || 'menunggu_konfirmasi',
    ],
  );
  return rows[0];
}

const SELECT_PESANAN = `
  SELECT pp.*,
         pr.nama AS nama_pakaian,
         pr.ukuran,
         pr.kerusakan,
         penjahit.nama AS nama_penjahit,
         pemilik.nama AS nama_pemilik
  FROM pesanan_pakaian pp
  LEFT JOIN pakaian_rusak pr ON pr.id = pp.pakaian_id
  LEFT JOIN pengguna penjahit ON penjahit.id = pp.penjahit_id
  LEFT JOIN pengguna pemilik ON pemilik.id = pp.pemilik_id
`;

export async function ambilPesananByPengguna(penggunaId, client) {
  const { rows } = await db(client).query(
    `${SELECT_PESANAN}
     WHERE pp.penjahit_id = $1 OR pp.pemilik_id = $1
     ORDER BY pp.dibuat_pada DESC, pp.id DESC`,
    [penggunaId],
  );
  return rows;
}

export async function cariPesananById(id, client) {
  const { rows } = await db(client).query(
    `${SELECT_PESANAN}
     WHERE pp.id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}

export async function perbaruiStatusPesanan(id, statusPesanan, statusPembayaran, client) {
  const { rows } = await db(client).query(
    `UPDATE pesanan_pakaian
     SET status_pesanan = COALESCE($2, status_pesanan),
         status_pembayaran = COALESCE($3, status_pembayaran),
         diperbarui_pada = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, statusPesanan ?? null, statusPembayaran ?? null],
  );
  if (!rows[0]) return null;
  return cariPesananById(id, client);
}
