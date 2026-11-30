import { galat } from '../lib/galat.js';
import * as repo from '../repositories/pakaian.repository.js';
import { cobaKirimNotifikasi } from './notifikasi.service.js';

const UKURAN = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Lainnya'];
const AWALAN_FOTO = 'data:image/jpeg;base64,';
const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai) {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw galat(404, 'Pakaian tidak ditemukan');
  return id;
}

function bacaFoto(nilai) {
  if (!nilai) return null;
  if (typeof nilai !== 'string' || !nilai.startsWith(AWALAN_FOTO)) {
    throw galat(400, 'Format foto tidak didukung');
  }
  const foto = Buffer.from(nilai.slice(AWALAN_FOTO.length), 'base64');
  // Tiga byte pertama file JPEG selalu FF D8 FF
  if (foto[0] !== 0xff || foto[1] !== 0xd8 || foto[2] !== 0xff) {
    throw galat(400, 'File foto tidak valid');
  }
  if (foto.length > 1024 * 1024) throw galat(400, 'Ukuran foto maksimal 1 MB');
  return foto;
}

function periksa(data = {}) {
  const hasil = {
    nama: teks(data.nama),
    deskripsi: teks(data.deskripsi),
    kerusakan: teks(data.kerusakan),
    ukuran: teks(data.ukuran) || null,
    harga: data.harga,
    foto: bacaFoto(data.foto),
  };
  const panjang = (nilai, min, maks) => nilai.length >= min && nilai.length <= maks;

  if (!panjang(hasil.nama, 3, 150)) throw galat(400, 'Nama pakaian harus 3 sampai 150 karakter');
  if (!panjang(hasil.deskripsi, 10, 2000)) throw galat(400, 'Deskripsi harus 10 sampai 2000 karakter');
  if (!panjang(hasil.kerusakan, 3, 1000)) throw galat(400, 'Jelaskan kerusakan, 3 sampai 1000 karakter');
  if (hasil.ukuran && !UKURAN.includes(hasil.ukuran)) throw galat(400, 'Ukuran tidak dikenal');
  if (!Number.isInteger(hasil.harga) || hasil.harga < 0 || hasil.harga > 100000000) {
    throw galat(400, 'Harga harus angka bulat dari 0 sampai 100.000.000');
  }
  return hasil;
}

export const daftar = (cari) => repo.daftarTersedia(teks(cari).slice(0, 100));
export const milik = (penggunaId) => repo.daftarMilik(penggunaId);

export async function detail(id) {
  const pakaian = await repo.cariById(bacaId(id));
  if (!pakaian) throw galat(404, 'Pakaian tidak ditemukan');
  return pakaian;
}

export async function foto(id) {
  const isi = await repo.ambilFoto(bacaId(id));
  if (!isi) throw galat(404, 'Foto tidak ditemukan');
  return isi;
}

export async function tambah(penggunaId, data) {
  const bersih = periksa(data);
  if (!bersih.foto) throw galat(400, 'Foto pakaian wajib diunggah');
  const id = await repo.tambah(penggunaId, bersih);
  await cobaKirimNotifikasi({
    penggunaId,
    judul: 'Pakaian sudah tayang',
    pesan: `"${bersih.nama}" sekarang tampil di marketplace.`,
    tautan: `/pakaian-rusak/${id}`,
  });
  return detail(id);
}

// Mencari tahu alasan perubahan ditolak
async function tolak(id, penggunaId) {
  const pakaian = await detail(id);
  if (pakaian.pemilik_id !== penggunaId) throw galat(403, 'Ini bukan pakaian milikmu');
  throw galat(409, 'Pakaian yang sudah dipesan atau terjual tidak bisa diubah');
}

export async function ubah(id, penggunaId, data) {
  const nomor = bacaId(id);
  if (!(await repo.ubah(nomor, penggunaId, periksa(data)))) await tolak(nomor, penggunaId);
  return detail(nomor);
}

export async function hapus(id, penggunaId) {
  const nomor = bacaId(id);
  if (!(await repo.hapus(nomor, penggunaId))) await tolak(nomor, penggunaId);
}
