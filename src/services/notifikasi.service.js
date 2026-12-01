import * as repo from '../repositories/notifikasi.repository.js';

export const kirimNotifikasi = repo.tambah;

export async function cobaKirimNotifikasi(data) {
  try {
    await repo.tambah(data);
  } catch (error) {
    console.error('Notifikasi gagal dikirim:', error.message);
  }
}
