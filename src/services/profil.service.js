import { galat } from '../lib/galat.js';
import { ubahProfil } from '../repositories/pengguna.repository.js';

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

export async function perbarui(id, data = {}) {
  const nama = teks(data.nama);
  const noHp = teks(data.no_hp);
  const alamat = teks(data.alamat);

  if (nama.length < 3 || nama.length > 100) throw galat(400, 'Nama harus 3 sampai 100 karakter');
  if (noHp && !/^\+?[0-9]{8,15}$/.test(noHp)) {
    throw galat(400, 'Nomor HP harus 8 sampai 15 angka, tanpa spasi');
  }
  if (alamat.length > 500) throw galat(400, 'Alamat maksimal 500 karakter');

  return ubahProfil(id, { nama, noHp: noHp || null, alamat: alamat || null });
}
