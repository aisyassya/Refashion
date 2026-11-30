const format = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const rupiah = (angka) => format.format(angka);

export const LABEL_STATUS = { tersedia: 'Tersedia', dipesan: 'Dipesan', terjual: 'Terjual' };
