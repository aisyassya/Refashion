import crypto from 'node:crypto';
import pool from '../db/pool.js';
import { galat } from '../lib/galat.js';

export async function lihatKeranjang(pembeliId) {
  const { rows } = await pool.query(
    `
    SELECT
      k.id,
      k.pembeli_id,
      k.produk_id,
      k.jumlah,
      k.dibuat_pada,
      p.penjahit_id,
      p.nama AS nama_produk,
      p.harga,
      p.stok,
      p.status,
      p.ukuran,
      p.kategori,
      (p.foto IS NOT NULL) AS ada_foto,
      u.nama AS nama_penjahit,
      (k.jumlah * p.harga) AS subtotal
    FROM keranjang_upcycling k
    JOIN produk_upcycling p ON p.id = k.produk_id
    JOIN pengguna u ON u.id = p.penjahit_id
    WHERE k.pembeli_id = $1
    ORDER BY k.dibuat_pada DESC, k.id DESC
    `,
    [pembeliId],
  );
  return rows;
}

export async function tambahKeKeranjang(pembeliId, produkId, jumlah = 1) {
  const { rows } = await pool.query(
    `
    INSERT INTO keranjang_upcycling (pembeli_id, produk_id, jumlah)
    VALUES ($1, $2, $3)
    ON CONFLICT (pembeli_id, produk_id)
    DO UPDATE SET jumlah = keranjang_upcycling.jumlah + EXCLUDED.jumlah
    RETURNING *
    `,
    [pembeliId, produkId, jumlah],
  );
  return rows[0] || null;
}

export async function ubahJumlahKeranjang(id, pembeliId, jumlah) {
  const { rows } = await pool.query(
    `
    UPDATE keranjang_upcycling
    SET jumlah = $3
    WHERE id = $1 AND pembeli_id = $2
    RETURNING *
    `,
    [id, pembeliId, jumlah],
  );
  return rows[0] || null;
}

export async function hapusItemKeranjang(id, pembeliId) {
  const { rowCount } = await pool.query(
    `DELETE FROM keranjang_upcycling WHERE id = $1 AND pembeli_id = $2`,
    [id, pembeliId],
  );
  return rowCount > 0;
}

export async function kosongkanKeranjang(pembeliId, client = pool) {
  await client.query(
    `DELETE FROM keranjang_upcycling WHERE pembeli_id = $1`,
    [pembeliId],
  );
}

export async function buatPesananCheckout({
  pembeliId,
  alamatPengiriman,
  metodePembayaran,
  catatan = null,
  statusPembayaran = 'dibayar',
}) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: items } = await client.query(
      `
      SELECT
        k.id AS keranjang_id,
        k.produk_id,
        k.jumlah,
        p.penjahit_id,
        p.nama AS nama_produk,
        p.harga,
        p.stok,
        p.status
      FROM keranjang_upcycling k
      JOIN produk_upcycling p ON p.id = k.produk_id
      WHERE k.pembeli_id = $1
      FOR UPDATE OF p
      `,
      [pembeliId],
    );

    if (items.length === 0) {
      throw galat(400, 'Keranjang produk upcycling masih kosong');
    }

    const pesananDibuat = [];

    for (const item of items) {
      if (item.status === 'arsip' || Number(item.stok) < Number(item.jumlah)) {
        throw galat(400, `Stok produk "${item.nama_produk}" tidak mencukupi`);
      }

      const stokSisa = Number(item.stok) - Number(item.jumlah);
      const statusProdukBaru = stokSisa === 0 ? 'habis' : 'tersedia';

      await client.query(
        `
        UPDATE produk_upcycling
        SET
          stok = $2,
          status = CASE WHEN status = 'arsip' THEN 'arsip' ELSE $3 END,
          diperbarui_pada = NOW()
        WHERE id = $1
        `,
        [item.produk_id, stokSisa, statusProdukBaru],
      );

      const totalHarga = Number(item.harga) * Number(item.jumlah);
      const kodePesanan = `UP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const { rows: [pesanan] } = await client.query(
        `
        INSERT INTO pesanan_upcycling (
          kode_pesanan,
          pembeli_id,
          penjahit_id,
          total_harga,
          alamat_pengiriman,
          metode_pembayaran,
          catatan,
          status_pembayaran,
          status_pesanan
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'menunggu_konfirmasi')
        RETURNING *
        `,
        [
          kodePesanan,
          pembeliId,
          item.penjahit_id,
          totalHarga,
          alamatPengiriman,
          metodePembayaran,
          catatan,
          statusPembayaran,
        ],
      );

      await client.query(
        `
        INSERT INTO item_pesanan_upcycling (
          pesanan_id,
          produk_id,
          jumlah,
          harga_satuan
        )
        VALUES ($1, $2, $3, $4)
        `,
        [pesanan.id, item.produk_id, item.jumlah, item.harga],
      );

      pesananDibuat.push({
        ...pesanan,
        items: [
          {
            produk_id: item.produk_id,
            nama_produk: item.nama_produk,
            jumlah: item.jumlah,
            harga_satuan: item.harga,
            subtotal: totalHarga,
          },
        ],
      });
    }

    await kosongkanKeranjang(pembeliId, client);
    await client.query('COMMIT');

    return pesananDibuat;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function perbaruiPembayaran(id, { statusPembayaran }) {
  const { rows } = await pool.query(
    `
    UPDATE pesanan_upcycling
    SET
      status_pembayaran = $2,
      diperbarui_pada = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [id, statusPembayaran],
  );
  return rows[0] || null;
}

export async function cariPesananById(id) {
  const { rows } = await pool.query(
    `SELECT * FROM pesanan_upcycling WHERE id = $1`,
    [id],
  );
  return rows[0] || null;
}

export async function daftarPesananPembeli(pembeliId) {
  const { rows } = await pool.query(
    `
    SELECT
      po.*,
      u.nama AS nama_penjahit,
      COALESCE(
        json_agg(
          json_build_object(
            'id', ip.id,
            'produk_id', ip.produk_id,
            'nama_produk', pr.nama,
            'jumlah', ip.jumlah,
            'harga_satuan', ip.harga_satuan,
            'subtotal', (ip.jumlah * ip.harga_satuan)
          )
        ) FILTER (WHERE ip.id IS NOT NULL),
        '[]'::json
      ) AS items
    FROM pesanan_upcycling po
    JOIN pengguna u ON u.id = po.penjahit_id
    LEFT JOIN item_pesanan_upcycling ip ON ip.pesanan_id = po.id
    LEFT JOIN produk_upcycling pr ON pr.id = ip.produk_id
    WHERE po.pembeli_id = $1
    GROUP BY po.id, u.nama
    ORDER BY po.dibuat_pada DESC, po.id DESC
    `,
    [pembeliId],
  );
  return rows;
}

export async function daftarRiwayatPenjualan(penjahitId) {
  const { rows } = await pool.query(
    `
    SELECT
      po.*,
      u.nama AS nama_pembeli,
      u.no_hp AS no_hp_pembeli,
      COALESCE(
        json_agg(
          json_build_object(
            'id', ip.id,
            'produk_id', ip.produk_id,
            'nama_produk', pr.nama,
            'jumlah', ip.jumlah,
            'harga_satuan', ip.harga_satuan,
            'subtotal', (ip.jumlah * ip.harga_satuan)
          )
        ) FILTER (WHERE ip.id IS NOT NULL),
        '[]'::json
      ) AS items
    FROM pesanan_upcycling po
    JOIN pengguna u ON u.id = po.pembeli_id
    LEFT JOIN item_pesanan_upcycling ip ON ip.pesanan_id = po.id
    LEFT JOIN produk_upcycling pr ON pr.id = ip.produk_id
    WHERE po.penjahit_id = $1
    GROUP BY po.id, u.nama, u.no_hp
    ORDER BY po.dibuat_pada DESC, po.id DESC
    `,
    [penjahitId],
  );
  return rows;
}
export async function perbaruiStatusPesanan(id, { statusPesanan, noResi = null }) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: [pesananLama] } = await client.query(
      `SELECT * FROM pesanan_upcycling WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (!pesananLama) {
      await client.query('ROLLBACK');
      return null;
    }

    if (
      statusPesanan === 'dibatalkan' &&
      pesananLama.status_pesanan !== 'dibatalkan' &&
      pesananLama.status_pesanan !== 'selesai'
    ) {
      const { rows: items } = await client.query(
        `SELECT produk_id, jumlah FROM item_pesanan_upcycling WHERE pesanan_id = $1`,
        [id],
      );

      for (const item of items) {
        await client.query(
          `
          UPDATE produk_upcycling
          SET
            stok = stok + $2,
            status = CASE WHEN status = 'arsip' THEN 'arsip' ELSE 'tersedia' END,
            diperbarui_pada = NOW()
          WHERE id = $1
          `,
          [item.produk_id, item.jumlah],
        );
      }
    }

    const { rows: [pesananBaru] } = await client.query(
      `
      UPDATE pesanan_upcycling
      SET
        status_pesanan = $2,
        no_resi = COALESCE($3, no_resi),
        diperbarui_pada = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id, statusPesanan, noResi],
    );

    await client.query('COMMIT');
    return pesananBaru;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
