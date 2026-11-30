import { galat } from '../lib/galat.js';
import * as repo from '../repositories/notifikasi.repository.js';
import { jumlahNotifikasiBaru } from '../repositories/dashboard.repository.js';

export async function daftar(req, res) {
  res.json({
    notifikasi: await repo.daftar(req.pengguna.id),
    belumDibaca: await jumlahNotifikasiBaru(req.pengguna.id),
  });
}

export async function jumlah(req, res) {
  res.json({ belumDibaca: await jumlahNotifikasiBaru(req.pengguna.id) });
}

export async function baca(req, res) {
  const id = Number(req.params.id);
  const valid = Number.isInteger(id) && id > 0 && id <= 2147483647;
  if (!valid || !(await repo.tandai(id, req.pengguna.id))) {
    throw galat(404, 'Notifikasi tidak ditemukan');
  }
  res.json({ pesan: 'Ditandai sudah dibaca' });
}

export async function bacaSemua(req, res) {
  await repo.tandaiSemua(req.pengguna.id);
  res.json({ pesan: 'Semua ditandai sudah dibaca' });
}
