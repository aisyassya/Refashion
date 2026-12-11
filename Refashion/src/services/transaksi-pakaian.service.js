import crypto from 'node:crypto';
import pool from '../db/pool.js';
import * as transaksiRepo from '../repositories/transaksi-pakaian.repository.js';
import { cobaKirimNotifikasi } from './notifikasi.service.js';

const TAUTAN_PESANAN = '/pesanan-pakaian';

const METODE_PEMBAYARAN_VALID = ['transfer_bank', 'transfer', 'e_wallet', 'qris', 'cod'];
const STATUS_PESANAN_VALID = [
  'menunggu_konfirmasi',
  'diproses',
  'dikirim',
  'selesai',
  'dibatalkan',
];
const STATUS_PEMBAYARAN_VALID = ['menunggu_pembayaran', 'dibayar', 'gagal', 'dikembalikan'];

function buatGalat(pesan, status = 400) {
  const err = new Error(pesan);
  err.status = status;
  return err;
}

function pastikanLogin(pengguna) {
  if (!pengguna) {
    throw buatGalat('Autentikasi diperlukan', 401);
  }
}

function pastikanPenjahit(pengguna) {
  pastikanLogin(pengguna);
  if (pengguna.peran !== 'penjahit') {
    throw buatGalat('Hanya penjahit yang dapat mengakses transaksi pembelian pakaian rusak', 403);
  }
}

function bacaIdPositif(nilai, label = 'ID') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id <= 0) {
    throw buatGalat(`${label} tidak valid`, 400);
  }
  return id;
}

function buatKodePesanan() {
  const tanggal = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const acak = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PPR-${tanggal}-${acak}`;
}

function validasiDetailCheckout(payload = {}) {
  const alamatPengiriman = String(payload.alamat_pengiriman || '').trim();
  const metodeRaw = String(payload.metode_pembayaran || 'transfer_bank').trim().toLowerCase();
  const metodePembayaran = metodeRaw === 'transfer' ? 'transfer_bank' : metodeRaw;
  const catatan = String(payload.catatan || '').trim();

  if (alamatPengiriman.length < 5) {
    throw buatGalat('Alamat pengiriman wajib diisi minimal 5 karakter', 400);
  }
  if (!METODE_PEMBAYARAN_VALID.includes(metodePembayaran)) {
    throw buatGalat('Metode pembayaran tidak valid', 400);
  }

  return {
    alamatPengiriman,
    metodePembayaran,
    catatan: catatan || null,
  };
}

export async function lihatKeranjang(pengguna) {
  pastikanPenjahit(pengguna);
  const items = await transaksiRepo.ambilDaftarKeranjang(pengguna.id);
  const totalHarga = items.reduce((acc, item) => acc + Number(item.harga || 0), 0);
  return {
    items,
    jumlah_item: items.length,
    total_harga: totalHarga,
  };
}

export async function masukkanKeranjang(pengguna, payload = {}) {
  pastikanPenjahit(pengguna);
  const pakaianId = bacaIdPositif(payload.pakaian_id ?? payload.pakaianId, 'ID pakaian rusak');

  const pakaian = await transaksiRepo.cariPakaianRusakById(pakaianId);
  if (!pakaian) {
    throw buatGalat('Pakaian rusak tidak ditemukan', 404);
  }
  if (Number(pakaian.pemilik_id) === Number(pengguna.id)) {
    throw buatGalat('Tidak dapat membeli pakaian rusak milik sendiri', 400);
  }
  if (pakaian.status !== 'tersedia') {
    throw buatGalat('Pakaian rusak ini sudah tidak tersedia', 400);
  }

  const sudahAda = await transaksiRepo.cekItemDiKeranjang(pengguna.id, pakaianId);
  if (sudahAda) {
    throw buatGalat('Pakaian rusak sudah ada di keranjang', 400);
  }

  const item = await transaksiRepo.tambahItemKeranjang(pengguna.id, pakaianId);
  const keranjangTerbaru = await lihatKeranjang(pengguna);

  return {
    item,
    items: keranjangTerbaru.items,
    jumlah_item: keranjangTerbaru.jumlah_item,
    total_harga: keranjangTerbaru.total_harga,
  };
}

export async function keluarkanKeranjang(pengguna, pakaianIdParam) {
  pastikanPenjahit(pengguna);
  const pakaianId = bacaIdPositif(pakaianIdParam, 'ID pakaian rusak');

  const terhapus = await transaksiRepo.hapusItemKeranjang(pengguna.id, pakaianId);
  if (!terhapus) {
    throw buatGalat('Item tidak ditemukan di keranjang', 404);
  }

  const keranjangTerbaru = await lihatKeranjang(pengguna);
  return {
    id_terhapus: terhapus.id,
    items: keranjangTerbaru.items,
    jumlah_item: keranjangTerbaru.jumlah_item,
    total_harga: keranjangTerbaru.total_harga,
  };
}

async function prosesPembuatanPesanan(pengguna, daftarPakaianId, payload, { hapusSemuaKeranjang = false } = {}) {
  const { alamatPengiriman, metodePembayaran, catatan } = validasiDetailCheckout(payload);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const pakaianTerkunci = [];
    for (const rawId of daftarPakaianId) {
      const pakaianId = bacaIdPositif(rawId, 'ID pakaian rusak');
      const pakaian = await transaksiRepo.cariPakaianRusakUntukUpdate(client, pakaianId);
      if (!pakaian) {
        throw buatGalat(`Pakaian rusak #${pakaianId} tidak ditemukan`, 404);
      }
      if (Number(pakaian.pemilik_id) === Number(pengguna.id)) {
        throw buatGalat(`Tidak dapat membeli pakaian rusak milik sendiri (${pakaian.nama})`, 400);
      }
      if (pakaian.status !== 'tersedia') {
        throw buatGalat(`Pakaian "${pakaian.nama}" sudah tidak tersedia`, 400);
      }
      pakaianTerkunci.push(pakaian);
    }

    const statusPembayaranAwal = metodePembayaran === 'cod' ? 'menunggu_pembayaran' : 'dibayar';
    const pesananDibuat = [];

    for (const pakaian of pakaianTerkunci) {
      const pesanan = await transaksiRepo.buatPesananPakaian(client, {
        kode_pesanan: buatKodePesanan(),
        pakaian_id: pakaian.id,
        penjahit_id: pengguna.id,
        pemilik_id: pakaian.pemilik_id,
        harga: Number(pakaian.harga || 0),
        alamat_pengiriman: alamatPengiriman,
        metode_pembayaran: metodePembayaran,
        catatan,
        status_pembayaran: statusPembayaranAwal,
        status_pesanan: 'menunggu_konfirmasi',
      });

      await transaksiRepo.ubahStatusPakaianRusak(client, pakaian.id, 'terjual');
      pesananDibuat.push(pesanan);
    }

    if (hapusSemuaKeranjang) {
      await transaksiRepo.kosongkanKeranjang(pengguna.id, client);
    } else {
      for (const pakaian of pakaianTerkunci) {
        await transaksiRepo.hapusItemKeranjang(pengguna.id, pakaian.id, client);
      }
    }

    await client.query('COMMIT');
    return pesananDibuat;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function beritahuPemilik(pengguna, daftarPesanan) {
  for (const pesanan of daftarPesanan) {
    await cobaKirimNotifikasi({
      penggunaId: pesanan.pemilik_id,
      judul: 'Pakaian rusakmu dipesan',
      pesan: `${pengguna.nama} memesan pakaianmu (${pesanan.kode_pesanan}). Segera proses pesanannya.`,
      tautan: TAUTAN_PESANAN,
    });
  }
}

export async function beliLangsung(pengguna, payload = {}) {
  pastikanPenjahit(pengguna);
  const pakaianId = bacaIdPositif(payload.pakaian_id ?? payload.pakaianId, 'ID pakaian rusak');
  const hasil = await prosesPembuatanPesanan(pengguna, [pakaianId], payload, {
    hapusSemuaKeranjang: false,
  });
  await beritahuPemilik(pengguna, hasil);
  return hasil[0];
}

export async function checkoutKeranjang(pengguna, payload = {}) {
  pastikanPenjahit(pengguna);

  const keranjang = await transaksiRepo.ambilDaftarKeranjang(pengguna.id);
  if (!keranjang.length) {
    throw buatGalat('Keranjang pakaian rusak masih kosong', 400);
  }

  let targetIds = keranjang.map((item) => item.pakaian_id);
  if (Array.isArray(payload.pakaian_ids) && payload.pakaian_ids.length > 0) {
    const dipilih = new Set(payload.pakaian_ids.map((id) => bacaIdPositif(id, 'ID pakaian rusak')));
    targetIds = targetIds.filter((id) => dipilih.has(id));
    if (!targetIds.length) {
      throw buatGalat('Tidak ada item keranjang valid yang dipilih untuk checkout', 400);
    }
  }

  const hasil = await prosesPembuatanPesanan(pengguna, targetIds, payload, {
    hapusSemuaKeranjang: !Array.isArray(payload.pakaian_ids) || payload.pakaian_ids.length === 0,
  });
  await beritahuPemilik(pengguna, hasil);
  return hasil;
}

export async function daftarPesananSaya(pengguna) {
  pastikanLogin(pengguna);
  return transaksiRepo.ambilPesananByPengguna(pengguna.id);
}

export async function detailPesanan(pengguna, pesananIdParam) {
  pastikanLogin(pengguna);
  const pesananId = bacaIdPositif(pesananIdParam, 'ID pesanan');
  const pesanan = await transaksiRepo.cariPesananById(pesananId);
  if (!pesanan) {
    throw buatGalat('Pesanan tidak ditemukan', 404);
  }

  const adalahPemilik = Number(pesanan.pemilik_id) === Number(pengguna.id);
  const adalahPenjahit = Number(pesanan.penjahit_id) === Number(pengguna.id);
  if (!adalahPemilik && !adalahPenjahit) {
    throw buatGalat('Anda tidak memiliki akses pada pesanan ini', 403);
  }

  return pesanan;
}

export async function ubahStatusPesanan(pengguna, pesananIdParam, payload = {}) {
  pastikanLogin(pengguna);
  const pesananId = bacaIdPositif(pesananIdParam, 'ID pesanan');

  const statusBaru =
    typeof payload === 'string'
      ? payload.trim()
      : String(payload?.status_pesanan ?? payload?.status ?? '').trim();

  const statusPembayaranBaru =
    typeof payload === 'object' && payload?.status_pembayaran
      ? String(payload.status_pembayaran).trim()
      : null;

  if (!statusBaru && !statusPembayaranBaru) {
    throw buatGalat('Status pesanan wajib diisi', 400);
  }
  if (statusBaru && !STATUS_PESANAN_VALID.includes(statusBaru)) {
    throw buatGalat('Status pesanan tidak valid', 400);
  }
  if (statusPembayaranBaru && !STATUS_PEMBAYARAN_VALID.includes(statusPembayaranBaru)) {
    throw buatGalat('Status pembayaran tidak valid', 400);
  }

  const pesanan = await transaksiRepo.cariPesananById(pesananId);
  if (!pesanan) {
    throw buatGalat('Pesanan tidak ditemukan', 404);
  }

  const adalahPemilik = Number(pesanan.pemilik_id) === Number(pengguna.id);
  const adalahPenjahit = Number(pesanan.penjahit_id) === Number(pengguna.id);
  if (!adalahPemilik && !adalahPenjahit) {
    throw buatGalat('Anda tidak memiliki akses pada pesanan ini', 403);
  }

  if (['selesai', 'dibatalkan'].includes(pesanan.status_pesanan)) {
    throw buatGalat(`Pesanan sudah ${pesanan.status_pesanan}, statusnya tidak bisa diubah lagi`, 409);
  }

  // Alur: pemilik memproses lalu mengirim; penjahit pembeli menyelesaikan; keduanya bisa membatalkan sebelum dikirim.
  const TRANSISI_PEMILIK = {
    menunggu_konfirmasi: ['diproses', 'dibatalkan'],
    diproses: ['dikirim', 'dibatalkan'],
  };
  const TRANSISI_PENJAHIT = {
    menunggu_konfirmasi: ['dibatalkan'],
    diproses: ['dibatalkan'],
    dikirim: ['selesai'],
  };
  const tabel = adalahPemilik ? TRANSISI_PEMILIK : TRANSISI_PENJAHIT;
  if (statusBaru && statusBaru !== pesanan.status_pesanan) {
    const boleh = tabel[pesanan.status_pesanan] || [];
    if (!boleh.includes(statusBaru)) {
      throw buatGalat(
        `Kamu tidak bisa mengubah pesanan dari "${pesanan.status_pesanan}" ke "${statusBaru}"`,
        403,
      );
    }
  }
  if (statusPembayaranBaru && !adalahPemilik) {
    throw buatGalat('Status pembayaran hanya bisa diubah oleh pemilik pakaian', 403);
  }

  let statusPembayaranFinal = statusPembayaranBaru;
  if (statusBaru === 'selesai' && pesanan.status_pembayaran === 'menunggu_pembayaran') {
    statusPembayaranFinal = 'dibayar';
  }

  const diperbarui = await transaksiRepo.perbaruiStatusPesanan(
    pesananId,
    statusBaru || pesanan.status_pesanan,
    statusPembayaranFinal,
  );

  if (statusBaru === 'dibatalkan') {
    await transaksiRepo.ubahStatusPakaianRusak(null, pesanan.pakaian_id, 'tersedia');
  }

  if (statusBaru && statusBaru !== pesanan.status_pesanan) {
    const LABEL = {
      diproses: 'sedang diproses pemilik',
      dikirim: 'sudah dikirim',
      selesai: 'diselesaikan pembeli',
      dibatalkan: 'dibatalkan',
    };
    await cobaKirimNotifikasi({
      penggunaId: adalahPemilik ? pesanan.penjahit_id : pesanan.pemilik_id,
      judul: 'Status pesanan pakaian rusak berubah',
      pesan: `Pesanan ${pesanan.kode_pesanan} ${LABEL[statusBaru] || statusBaru}.`,
      tautan: TAUTAN_PESANAN,
    });
  }

  return diperbarui;
}