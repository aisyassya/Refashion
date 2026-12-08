import { cobaKirimNotifikasi } from './notifikasi.service.js';
import { galat } from '../lib/galat.js';
import * as layananRepo from '../repositories/layanan-jahit.repository.js';
import * as pesananJasaRepo from '../repositories/pesanan-jasa.repository.js';

const teks = (nilai) =>
  typeof nilai === 'string' ? nilai.trim() : '';

function bacaId(nilai, pesan = 'ID tidak valid') {
  const id = Number(nilai);

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(400, pesan);
  }

  return id;
}

// Membuat pesanan jasa jahit oleh pembeli.
export async function buatPemesananJasa(pengguna, data = {}) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }

  if (pengguna.peran !== 'pembeli') {
    throw galat(403, 'Hanya pembeli yang dapat memesan layanan jahit');
  }

  const layananId = bacaId(
    data.layanan_id ?? data.layananId,
    'Layanan jahit tidak valid',
  );

  const layanan = await layananRepo.detailLayananJahitById(layananId);

  if (!layanan || layanan.status !== 'aktif') {
    throw galat(404, 'Layanan jahit tidak ditemukan atau tidak aktif');
  }

  if (Number(layanan.penjahit_id) === Number(pengguna.id)) {
    throw galat(400, 'Tidak dapat memesan layanan milik sendiri');
  }

  const jumlah = Number(data.jumlah ?? 1);

  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 100) {
    throw galat(400, 'Jumlah pesanan harus antara 1 sampai 100');
  }

  const catatanPermintaan = teks(
    data.catatan_permintaan ?? data.catatanPermintaan,
  );

  if (catatanPermintaan.length < 5) {
    throw galat(400, 'Catatan permintaan wajib diisi minimal 5 karakter');
  }

  const catatanUkuran =
    teks(data.catatan_ukuran ?? data.catatanUkuran) || null;

  const estimasiHarga = Number(layanan.harga_mulai) * jumlah;

  if (
    !Number.isSafeInteger(estimasiHarga) ||
    estimasiHarga < 0 ||
    estimasiHarga > 2147483647
  ) {
    throw galat(400, 'Estimasi harga tidak valid');
  }

  return pesananJasaRepo.buatPesananJasa({
    layananId: layanan.id,
    pembeliId: pengguna.id,
    penjahitId: layanan.penjahit_id,
    jumlah,
    catatanPermintaan,
    catatanUkuran,
    estimasiHarga,
  });
}

// Mengambil riwayat pesanan sesuai jenis akun.
export async function ambilRiwayatPesananJasa(pengguna) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }

  if (pengguna.peran === 'penjahit') {
    return pesananJasaRepo.daftarPesananJasaPenjahit(pengguna.id);
  }

  if (pengguna.peran === 'pembeli') {
    return pesananJasaRepo.daftarPesananJasaPembeli(pengguna.id);
  }

  throw galat(403, 'Peran akun tidak diizinkan');
}

// Mengubah status pesanan oleh penjahit.
export async function ubahStatusPesananJasa(
  pengguna,
  idParam,
  data = {},
) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }

  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya penjahit yang dapat mengubah status pesanan');
  }

  const id = bacaId(idParam, 'ID pesanan tidak valid');
  const pesanan = await pesananJasaRepo.cariPesananJasaById(id);

  if (!pesanan) {
    throw galat(404, 'Pesanan jasa tidak ditemukan');
  }

  if (Number(pesanan.penjahit_id) !== Number(pengguna.id)) {
    throw galat(403, 'Kamu tidak memiliki akses ke pesanan ini');
  }

  const statusBaru = teks(data.status);

  const transisi = {
    menunggu_konfirmasi: ['diterima', 'ditolak'],
    diterima: ['dikerjakan'],
    dikerjakan: ['selesai'],
  };

  if (!transisi[pesanan.status]?.includes(statusBaru)) {
    throw galat(400, 'Perubahan status pesanan tidak diizinkan');
  }

  let estimasiHarga;

  if (data.estimasi_harga !== undefined) {
    if (statusBaru !== 'diterima') {
      throw galat(400, 'Estimasi harga hanya dapat diubah saat menerima pesanan');
    }

    estimasiHarga = Number(data.estimasi_harga);

    if (
      !Number.isInteger(estimasiHarga) ||
      estimasiHarga < 0 ||
      estimasiHarga > 2147483647
    ) {
      throw galat(400, 'Estimasi harga tidak valid');
    }
  }

  const hasil = await pesananJasaRepo.perbaruiStatusPesananJasa(id, {
    status: statusBaru,
    estimasiHarga,
  });

  const notifikasi = {
    diterima: {
      judul: 'Pesanan jasa diterima',
      pesan: 'Penjahit telah menerima pesanan jasa jahit kamu.',
    },
    ditolak: {
      judul: 'Pesanan jasa ditolak',
      pesan: 'Maaf, pesanan jasa jahit kamu ditolak oleh penjahit.',
    },
    dikerjakan: {
      judul: 'Pesanan mulai dikerjakan',
      pesan: 'Pesanan jasa jahit kamu mulai dikerjakan.',
    },
    selesai: {
      judul: 'Pesanan jasa selesai',
      pesan: 'Pesanan jasa jahit kamu telah selesai.',
    },
  };

  await cobaKirimNotifikasi({
    penggunaId: pesanan.pembeli_id,
    ...notifikasi[statusBaru],
    tautan: '/pesanan-jasa',
  });

  return hasil;
}