import { galat } from './galat.js';

const AWALAN_JPEG = 'data:image/jpeg;base64,';

// Membaca foto JPEG dari data URL (hasil kecilkanFoto di frontend). Mengembalikan Buffer.
export function bacaFotoJpeg(nilai, { maksBayt = 1024 * 1024 } = {}) {
  if (typeof nilai !== 'string' || !nilai.startsWith(AWALAN_JPEG)) {
    throw galat(400, 'Format foto tidak didukung');
  }
  const foto = Buffer.from(nilai.slice(AWALAN_JPEG.length), 'base64');
  if (foto[0] !== 0xff || foto[1] !== 0xd8 || foto[2] !== 0xff) {
    throw galat(400, 'File foto tidak valid');
  }
  if (foto.length > maksBayt) throw galat(400, 'Ukuran foto maksimal 1 MB');
  return foto;
}

export const adalahDataJpeg = (nilai) => typeof nilai === 'string' && nilai.startsWith(AWALAN_JPEG);
