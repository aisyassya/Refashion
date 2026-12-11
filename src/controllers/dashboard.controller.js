import * as repo from '../repositories/dashboard.repository.js';


export async function ringkasanKeuangan(penggunaId, sekarang = new Date()) {
  const rows = await repo.transaksiKeuangan(penggunaId);
  const bulanKosong = () => {
    const daftar = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(sekarang.getUTCFullYear(), sekarang.getUTCMonth() - i, 1));
      daftar.push({ bulan: d.toISOString().slice(0, 7), total: 0 });
    }
    return daftar;
  };
  const ringkas = (arah) => {
    const hasil = { selesai: 0, berjalan: 0, jumlah: 0, sumber: [], bulanan: bulanKosong() };
    const perSumber = new Map();
    for (const r of rows.filter((x) => x.arah === arah)) {
      const nominal = Number(r.nominal);
      hasil[r.final ? 'selesai' : 'berjalan'] += nominal;
      hasil.jumlah += 1;
      const sumber = perSumber.get(r.sumber) ?? { sumber: r.sumber, total: 0, jumlah: 0 };
      sumber.total += nominal;
      sumber.jumlah += 1;
      perSumber.set(r.sumber, sumber);
      const bln = hasil.bulanan.find((b) => b.bulan === r.bulan);
      if (bln) bln.total += nominal;
    }
    hasil.sumber = [...perSumber.values()].sort((x, y) => y.total - x.total);
    return hasil;
  };
  const penjualan = ringkas('masuk');
  const pembelian = ringkas('keluar');
  return { penjualan, pembelian, selisih: penjualan.selesai - pembelian.selesai };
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
