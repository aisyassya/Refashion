import { galat } from '../lib/galat.js';
import * as layananRepo from '../repositories/layanan-jahit.repository.js';

const KATEGORI_VALID = [
  'perbaikan',
  'permintaan_kustom',
  'permintaan_upcycling',
  'lainnya',
];

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai, pesan = 'Layanan jahit tidak ditemukan') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(404, pesan);
  }
  return id;
}

export async function ambilDaftarLayananJahit(query = {}) {
  const cari = teks(query.cari);
  const kategori = teks(query.kategori).toLowerCase();
  const penjahitId = query.penjahit_id || query.penjahitId ? bacaId(query.penjahit_id ?? query.penjahitId) : null;

  return layananRepo.daftarLayananJahit({ cari, kategori, penjahitId });
}

export async function ambilDetailLayananJahit(idParam) {
  const id = bacaId(idParam, 'Layanan jahit tidak ditemukan');
  const layanan = await layananRepo.detailLayananJahitById(id);
  if (!layanan) {
    throw galat(404, 'Layanan jahit tidak ditemukan');
  }
  return layanan;
}

export async function tambahLayananJahit(pengguna, data = {}) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya akun penjahit yang dapat menambah layanan jahit');
  }

  const namaLayanan = teks(data.nama_layanan ?? data.namaLayanan);
  if (namaLayanan.length < 3) {
    throw galat(400, 'Nama layanan wajib diisi minimal 3 karakter');
  }

  const deskripsi = teks(data.deskripsi);
  if (deskripsi.length < 5) {
    throw galat(400, 'Deskripsi layanan wajib diisi minimal 5 karakter');
  }

  const kategoriRaw = teks(data.kategori || 'perbaikan').toLowerCase();
  const kategori = KATEGORI_VALID.includes(kategoriRaw) ? kategoriRaw : 'lainnya';

  const estimasiHari = Number(data.estimasi_hari ?? data.estimasiHari ?? 3);
  if (!Number.isInteger(estimasiHari) || estimasiHari < 1 || estimasiHari > 365) {
    throw galat(400, 'Estimasi hari minimal 1 hari');
  }

  const hargaMulai = Number(data.harga_mulai ?? data.hargaMulai ?? 0);
  if (!Number.isInteger(hargaMulai) || hargaMulai < 0) {
    throw galat(400, 'Harga mulai tidak valid');
  }

  return layananRepo.buatLayananJahit({
    penjahitId: pengguna.id,
    namaLayanan,
    deskripsi,
    kategori,
    estimasiHari,
    hargaMulai,
  });
}