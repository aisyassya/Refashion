import * as repo from '../repositories/dashboard.repository.js';

// Ringkasan uang: pemasukan, pengeluaran, rincian per sumber, dan 6 bulan terakhir.
export async function ringkasanKeuangan(penggunaId, sekarang = new Date()) {
  const rows = await repo.transaksiKeuangan(penggunaId);
  const total = { masuk: { selesai: 0, berjalan: 0 }, keluar: { selesai: 0, berjalan: 0 } };
  const perSumber = new Map();
  const bulanan = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(sekarang.getUTCFullYear(), sekarang.getUTCMonth() - i, 1));
    bulanan.push({ bulan: d.toISOString().slice(0, 7), pemasukan: 0, pengeluaran: 0 });
  }
  for (const r of rows) {
    const nominal = Number(r.nominal);
    total[r.arah][r.final ? 'selesai' : 'berjalan'] += nominal;
    const sumber = perSumber.get(r.sumber) ?? { sumber: r.sumber, arah: r.arah, total: 0, jumlah: 0 };
    sumber.total += nominal;
    sumber.jumlah += 1;
    perSumber.set(r.sumber, sumber);
    const bln = bulanan.find((b) => b.bulan === r.bulan);
    if (bln) bln[r.arah === 'masuk' ? 'pemasukan' : 'pengeluaran'] += nominal;
  }
  return {
    pemasukan: total.masuk,
    pengeluaran: total.keluar,
    selisih: total.masuk.selesai - total.keluar.selesai,
    jumlahTransaksi: rows.length,
    sumber: [...perSumber.values()].sort((a, b) => b.total - a.total),
    bulanan,
  };
}

export async function pembeli(req, res) {
  const pakaian = { tersedia: 0, dipesan: 0, terjual: 0 };
  for (const baris of await repo.pakaianMilik(req.pengguna.id)) {
    pakaian[baris.status] = baris.jumlah;
  }
  res.json({
    pakaian,
    notifikasiBaru: await repo.jumlahNotifikasiBaru(req.pengguna.id),
    keuangan: await ringkasanKeuangan(req.pengguna.id),
  });
}

export async function penjahit(req, res) {
  res.json({
    pakaianTersedia: await repo.jumlahPakaianTersedia(),
    notifikasiBaru: await repo.jumlahNotifikasiBaru(req.pengguna.id),
    keuangan: await ringkasanKeuangan(req.pengguna.id),
  });
}
