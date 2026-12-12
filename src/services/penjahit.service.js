import { galat } from '../lib/galat.js';
import * as penjahitRepo from '../repositories/penjahit.repository.js';

function bacaId(nilai, pesan = 'Penjahit tidak ditemukan') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(404, pesan);
  }
  return id;
}

export async function ambilDaftarPenjahit(query = {}) {
  const cari = typeof query.cari === 'string' ? query.cari.trim() : '';
  return penjahitRepo.daftarPenjahit({ cari });
}

export async function ambilDetailPenjahit(idParam) {
  const id = bacaId(idParam, 'Penjahit tidak ditemukan');
  const penjahit = await penjahitRepo.detailPenjahitById(id);
  if (!penjahit) {
    throw galat(404, 'Penjahit tidak ditemukan');
  }
  return penjahit;
}
