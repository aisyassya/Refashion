import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/auth.js';
import { galat } from '../lib/galat.js';
import { cariById } from '../repositories/pengguna.repository.js';

// Pakai untuk endpoint yang hanya boleh diakses pengguna yang sudah masuk
export async function wajibMasuk(req, res, next) {
  const [jenis, token] = (req.headers.authorization || '').split(' ');
  if (jenis !== 'Bearer' || !token) throw galat(401, 'Silakan masuk terlebih dahulu');

  let isi;
  try {
    isi = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw galat(401, 'Sesi berakhir, silakan masuk lagi');
  }

  const pengguna = await cariById(Number(isi.sub));
  if (!pengguna) throw galat(401, 'Akun tidak ditemukan');
  req.pengguna = pengguna;
  next();
}

// Contoh: router.post('/', wajibMasuk, wajibPeran('penjahit'), controller)
export const wajibPeran = (...peran) => (req, res, next) => {
  if (!peran.includes(req.pengguna?.peran)) {
    throw galat(403, 'Akun kamu tidak punya akses ke fitur ini');
  }
  next();
};
