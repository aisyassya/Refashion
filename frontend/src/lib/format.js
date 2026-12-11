const format = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const rupiah = (angka) => format.format(angka);

export const LABEL_STATUS = { tersedia: 'Tersedia', dipesan: 'Dipesan', terjual: 'Terjual' };


export const STATUS_PESANAN = {
  menunggu_konfirmasi: { label: 'Menunggu konfirmasi', kelas: 'st-menunggu' },
  diproses: { label: 'Diproses', kelas: 'st-proses' },
  dikonfirmasi: { label: 'Dikonfirmasi', kelas: 'st-proses' },
  dikirim: { label: 'Dalam pengiriman', kelas: 'st-kirim' },
  selesai: { label: 'Selesai', kelas: 'st-selesai' },
  diterima: { label: 'Diterima', kelas: 'st-proses' },
  dikerjakan: { label: 'Sedang dikerjakan', kelas: 'st-proses' },
  ditolak: { label: 'Ditolak', kelas: 'st-batal' },
  dibatalkan: { label: 'Dibatalkan', kelas: 'st-batal' },
};

export const STATUS_BAYAR = {
  menunggu_pembayaran: { label: 'Menunggu pembayaran', kelas: 'st-menunggu' },
  dibayar: { label: 'Sudah dibayar', kelas: 'st-selesai' },
  gagal: { label: 'Pembayaran gagal', kelas: 'st-batal' },
  dikembalikan: { label: 'Dikembalikan', kelas: 'st-proses' },
};

export const METODE_BAYAR = {
  transfer_bank: 'Transfer bank',
  transfer: 'Transfer bank',
  e_wallet: 'E-wallet',
  ewallet: 'E-wallet',
  qris: 'QRIS',
  cod: 'Bayar di tempat (COD)',
};

export const LANGKAH_PAKAIAN = [
  { nilai: 'menunggu_konfirmasi', label: 'Dipesan' },
  { nilai: 'diproses', label: 'Diproses' },
  { nilai: 'dikirim', label: 'Dikirim' },
  { nilai: 'selesai', label: 'Selesai' },
];

export const LANGKAH_UPCYCLING = [
  { nilai: 'menunggu_konfirmasi', label: 'Dipesan' },
  { nilai: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { nilai: 'dikirim', label: 'Dikirim' },
  { nilai: 'selesai', label: 'Selesai' },
];

export function tanggalWaktu(nilai) {
  if (!nilai) return '-';
  return new Date(nilai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

export const LANGKAH_JASA = [
  { nilai: 'menunggu_konfirmasi', label: 'Dipesan' },
  { nilai: 'diterima', label: 'Diterima' },
  { nilai: 'dikerjakan', label: 'Dikerjakan' },
  { nilai: 'selesai', label: 'Selesai' },
];

export const PENGANTARAN = {
  antar_toko: { judul: 'Antar sendiri ke toko', ket: 'Kamu membawa barang ke toko penjahit.' },
  driver: { judul: 'Dijemput driver', ket: 'Driver mengambil barang di alamatmu.' },
};
