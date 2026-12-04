import { galat } from '../lib/galat.js';
import * as layananRepo from '../repositories/layanan-jahit.repository.js';
import * as pesananJasaRepo from '../repositories/pesanan-jasa.repository.js';

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai, pesan = 'ID tidak valid') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(400, pesan);
  }
  return id;
}

export async function buatPemesananJasa(pengguna, data = {}) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran === 'penjahit') {
    throw galat(403, 'Akun penjahit tidak dapat memesan layanan jahit');
  }

  const layananId = bacaId(data.layanan_id ?? data.layananId, 'Layanan jahit tidak valid');
  const layanan = await layananRepo.detailLayananJahitById(layananId);
  if (!layanan || layanan.status !== 'aktif') {
    throw galat(404, 'Layanan jahit tidak ditemukan atau tidak aktif');
  }

  if (Number(layanan.penjahit_id) === Number(pengguna.id)) {
    throw galat(400, 'Tidak dapat memesan layanan milik sendiri');
  }

  const jumlah = Number(data.jumlah ?? 1);
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 100) {
    throw galat(400, 'Jumlah pesanan minimal 1');
  }

  const catatanPermintaan = teks(data.catatan_permintaan ?? data.catatanPermintaan);
  if (catatanPermintaan.length < 5) {
    throw galat(400, 'Catatan permintaan wajib diisi minimal 5 karakter');
  }

  const catatanUkuran = teks(data.catatan_ukuran ?? data.catatanUkuran) || null;
  const estimasiHarga = Number(layanan.harga_mulai) * jumlah;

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

export async function ambilRiwayatPesananJasa(pengguna) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran === 'penjahit') {
    return pesananJasaRepo.daftarPesananJasaPenjahit(pengguna.id);
  }
  return pesananJasaRepo.daftarPesananJasaPembeli(pengguna.id);
}