import { galat } from '../lib/galat.js';
import { adalahDataJpeg, bacaFotoJpeg } from '../lib/foto.js';
import * as portofolioRepo from '../repositories/portofolio-penjahit.repository.js';

const KATEGORI_VALID = ['upcycling', 'kustom', 'perbaikan', 'lainnya'];

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai, pesan = 'Portofolio tidak ditemukan') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(404, pesan);
  }
  return id;
}

function normalisasiFotoUrl(nilai) {
  const raw = teks(nilai);
  if (!raw) return null;
  if (adalahDataJpeg(raw)) {
    bacaFotoJpeg(raw); // memeriksa isi dan ukuran (maks 1 MB)
    return raw;
  }
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) {
    return raw;
  }
  throw galat(400, 'URL foto tidak valid');
}

function normalisasiTahun(nilai) {
  if (nilai === undefined || nilai === null || nilai === '') {
    return null;
  }
  const tahun = Number(nilai);
  if (!Number.isInteger(tahun) || tahun < 1900 || tahun > 2100) {
    throw galat(400, 'Tahun karya tidak valid');
  }
  return tahun;
}

export async function ambilPortofolioPenjahit(penjahitIdParam) {
  const penjahitId = bacaId(penjahitIdParam, 'Penjahit tidak ditemukan');
  return portofolioRepo.daftarPortofolioByPenjahitId(penjahitId);
}

export async function tambahPortofolioPenjahit(pengguna, data = {}) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya akun penjahit yang dapat menambah portofolio');
  }

  const judul = teks(data.judul);
  if (judul.length < 3) {
    throw galat(400, 'Judul portofolio wajib diisi minimal 3 karakter');
  }

  const deskripsi = teks(data.deskripsi);
  if (deskripsi.length < 5) {
    throw galat(400, 'Deskripsi portofolio wajib diisi minimal 5 karakter');
  }

  const kategoriRaw = teks(data.kategori || 'upcycling').toLowerCase();
  const kategori = KATEGORI_VALID.includes(kategoriRaw) ? kategoriRaw : 'lainnya';
  const fotoUrl = normalisasiFotoUrl(data.foto_url ?? data.fotoUrl);
  const tahunKarya = normalisasiTahun(data.tahun_karya ?? data.tahunKarya);

  return portofolioRepo.buatPortofolio({
    penjahitId: pengguna.id,
    judul,
    kategori,
    deskripsi,
    fotoUrl,
    tahunKarya,
  });
}

export async function hapusPortofolioPenjahit(pengguna, idParam) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya akun penjahit yang dapat menghapus portofolio');
  }

  const id = bacaId(idParam, 'Portofolio tidak ditemukan');
  const terhapus = await portofolioRepo.hapusPortofolioById(id, pengguna.id);
  if (!terhapus) {
    throw galat(404, 'Portofolio tidak ditemukan atau bukan milik Anda');
  }
  return terhapus;
}