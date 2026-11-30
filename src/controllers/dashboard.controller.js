import * as repo from '../repositories/dashboard.repository.js';

export async function pembeli(req, res) {
  const pakaian = { tersedia: 0, dipesan: 0, terjual: 0 };
  for (const baris of await repo.pakaianMilik(req.pengguna.id)) {
    pakaian[baris.status] = baris.jumlah;
  }
  res.json({ pakaian, notifikasiBaru: await repo.jumlahNotifikasiBaru(req.pengguna.id) });
}

export async function penjahit(req, res) {
  res.json({
    pakaianTersedia: await repo.jumlahPakaianTersedia(),
    notifikasiBaru: await repo.jumlahNotifikasiBaru(req.pengguna.id),
  });
}
