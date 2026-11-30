import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, MASA_BERLAKU } from '../config/auth.js';
import { galat } from '../lib/galat.js';
import { buatPengguna, cariUntukMasuk } from '../repositories/pengguna.repository.js';
import { cobaKirimNotifikasi } from './notifikasi.service.js';

const PERAN = ['pembeli', 'penjahit'];
const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function buatSesi(pengguna) {
  const token = jwt.sign({}, JWT_SECRET, {
    subject: String(pengguna.id),
    expiresIn: MASA_BERLAKU,
  });
  return { token, pengguna };
}

export async function daftar(data = {}) {
  const nama = teks(data.nama);
  const email = teks(data.email).toLowerCase();
  const password = typeof data.password === 'string' ? data.password : '';
  const { peran } = data;

  if (nama.length < 3 || nama.length > 100) throw galat(400, 'Nama harus 3 sampai 100 karakter');
  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw galat(400, 'Format email tidak benar');
  }
  // bcrypt hanya memakai 72 byte pertama
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw galat(400, 'Password harus 8 sampai 72 karakter');
  }
  if (!PERAN.includes(peran)) throw galat(400, 'Pilih peran pembeli atau penjahit');

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const akun = await buatPengguna({ nama, email, passwordHash, peran });
    await cobaKirimNotifikasi({
      penggunaId: akun.id,
      judul: 'Selamat datang di ReFashion',
      pesan: 'Lengkapi nomor HP dan alamat supaya mudah dihubungi.',
      tautan: '/profil/edit',
    });
    return buatSesi(akun);
  } catch (error) {
    if (error.code === '23505') throw galat(409, 'Email sudah terdaftar');
    throw error;
  }
}

export async function masuk(data = {}) {
  const email = teks(data.email).toLowerCase();
  const password = typeof data.password === 'string' ? data.password : '';
  if (!email || !password) throw galat(400, 'Email dan password wajib diisi');

  const akun = await cariUntukMasuk(email);
  const cocok = akun && (await bcrypt.compare(password, akun.password_hash));
  if (!cocok) throw galat(401, 'Email atau password salah');

  const { password_hash, ...pengguna } = akun;
  return buatSesi(pengguna);
}
