import * as repo from '../repositories/notifikasi.repository.js';

// Untuk dipakai fitur lain:
// await kirimNotifikasi({ penggunaId, judul, pesan, tautan: '/alamat-halaman' });
export const kirimNotifikasi = repo.tambah;

// Versi yang tidak menggagalkan proses utama kalau notifikasi gagal disimpan.
// Jangan dipakai di dalam transaksi database.
export async function cobaKirimNotifikasi(data) {
  try {
    await repo.tambah(data);
  } catch (error) {
    console.error('Notifikasi gagal dikirim:', error.message);
  }
}
