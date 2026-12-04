import { galat } from '../lib/galat.js';
import * as upcyclingRepo from '../repositories/upcycling.repository.js';

const KATEGORI_VALID = [
  'atasan',
  'bawahan',
  'outerwear',
  'dress',
  'tas',
  'aksesoris',
  'lainnya',
];

const STATUS_PRODUK = ['tersedia', 'habis', 'arsip'];

const MIME_FOTO_VALID = ['image/jpeg', 'image/png', 'image/webp'];
const MAKS_UKURAN_FOTO = 2 * 1024 * 1024; // 2 MB

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai, pesan = 'Produk upcycling tidak ditemukan') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(404, pesan);
  }
  return id;
}

function pastikanPenjahit(pengguna) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya akun penjahit yang dapat mengelola produk upcycling');
  }
}

function ekstrakFoto(data = {}, file = null) {
  if (file) {
    if (!MIME_FOTO_VALID.includes(file.mimetype)) {
      throw galat(400, 'Format foto harus JPG, PNG, atau WebP');
    }
    if (file.buffer && file.buffer.length > MAKS_UKURAN_FOTO) {
      throw galat(400, 'Ukuran foto maksimal 2 MB');
    }
    return {
      adaFoto: true,
      foto: file.buffer,
      fotoMime: file.mimetype,
    };
  }

  const mentah = data.foto_base64 ?? data.fotoBase64 ?? data.foto;
  if (!mentah || typeof mentah !== 'string') {
    return { adaFoto: false, foto: null, fotoMime: null };
  }

  const trimmed = mentah.trim();
  const match = trimmed.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
  if (match) {
    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAKS_UKURAN_FOTO) {
      throw galat(400, 'Ukuran foto maksimal 2 MB');
    }
    return { adaFoto: true, foto: buffer, fotoMime: mime };
  }

  const mimeFallback = teks(data.foto_mime ?? data.fotoMime) || 'image/jpeg';
  if (!MIME_FOTO_VALID.includes(mimeFallback)) {
    throw galat(400, 'Format foto harus JPG, PNG, atau WebP');
  }

  const buffer = Buffer.from(trimmed, 'base64');
  if (buffer.length === 0 || buffer.length > MAKS_UKURAN_FOTO) {
    throw galat(400, 'Ukuran foto maksimal 2 MB');
  }

  return { adaFoto: true, foto: buffer, fotoMime: mimeFallback };
}

function periksaInputProduk(data = {}, { partial = false } = {}) {
  const hasil = {};

  if (!partial || data.nama !== undefined) {
    const nama = teks(data.nama);
    if (nama.length < 3 || nama.length > 150) {
      throw galat(400, 'Nama produk upcycling harus 3 sampai 150 karakter');
    }
    hasil.nama = nama;
  }

  if (!partial || data.deskripsi !== undefined) {
    const deskripsi = teks(data.deskripsi);
    if (deskripsi.length < 10 || deskripsi.length > 2000) {
      throw galat(400, 'Deskripsi produk harus 10 sampai 2000 karakter');
    }
    hasil.deskripsi = deskripsi;
  }

  if (!partial || data.kategori !== undefined) {
    const kategori = teks(data.kategori).toLowerCase() || 'lainnya';
    if (!KATEGORI_VALID.includes(kategori)) {
      throw galat(400, 'Kategori produk upcycling tidak valid');
    }
    hasil.kategori = kategori;
  }

  if (!partial || data.ukuran !== undefined) {
    const ukuran = teks(data.ukuran) || 'All Size';
    if (ukuran.length > 30) {
      throw galat(400, 'Ukuran produk maksimal 30 karakter');
    }
    hasil.ukuran = ukuran;
  }

  if (!partial || data.bahan_asal !== undefined || data.bahanAsal !== undefined) {
    const bahan = teks(data.bahan_asal ?? data.bahanAsal);
    if (bahan.length > 120) {
      throw galat(400, 'Bahan asal maksimal 120 karakter');
    }
    hasil.bahanAsal = bahan || null;
  }

  if (!partial || data.harga !== undefined) {
    const harga = Number(data.harga);
    if (!Number.isFinite(harga) || harga < 1000 || harga > 100000000) {
      throw galat(400, 'Harga produk harus antara Rp1.000 dan Rp100.000.000');
    }
    hasil.harga = Math.round(harga);
  }

  if (!partial || data.stok !== undefined) {
    const stok = Number(data.stok);
    if (!Number.isInteger(stok) || stok < 0 || stok > 10000) {
      throw galat(400, 'Stok produk harus bilangan bulat 0 sampai 10000');
    }
    hasil.stok = stok;
  }

  if (data.status !== undefined) {
    const status = teks(data.status);
    if (!STATUS_PRODUK.includes(status)) {
      throw galat(400, 'Status produk upcycling tidak valid');
    }
    hasil.status = status;
  }

  return hasil;
}

export async function daftarProduk(query = {}) {
  const cari = teks(query.cari ?? query.q ?? query.search).slice(0, 100);
  const kategoriMentah = teks(query.kategori).toLowerCase();
  const kategori = KATEGORI_VALID.includes(kategoriMentah) ? kategoriMentah : '';

  return upcyclingRepo.daftarSemua({ cari, kategori });
}

export async function daftarProdukSaya(pengguna) {
  pastikanPenjahit(pengguna);
  return upcyclingRepo.daftarByPenjahit(pengguna.id);
}

export async function detailProduk(idParam) {
  const id = bacaId(idParam);
  const produk = await upcyclingRepo.cariById(id);
  if (!produk) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }
  return produk;
}

export async function ambilFotoProduk(idParam) {
  const id = bacaId(idParam);
  const dataFoto = await upcyclingRepo.ambilFoto(id);
  if (!dataFoto || !dataFoto.foto) {
    throw galat(404, 'Foto produk upcycling tidak ditemukan');
  }
  return {
    buffer: dataFoto.foto,
    mime: MIME_FOTO_VALID.includes(dataFoto.foto_mime) ? dataFoto.foto_mime : 'image/jpeg',
  };
}

export async function tambahProduk(pengguna, data = {}, file = null) {
  pastikanPenjahit(pengguna);
  const valid = periksaInputProduk(data, { partial: false });
  const infoFoto = ekstrakFoto(data, file);

  const stokAwal = valid.stok ?? 1;
  let statusAwal = valid.status ?? (stokAwal > 0 ? 'tersedia' : 'habis');
  if (stokAwal === 0 && statusAwal === 'tersedia') {
    statusAwal = 'habis';
  }

  return upcyclingRepo.buat({
    penjahitId: pengguna.id,
    nama: valid.nama,
    deskripsi: valid.deskripsi,
    kategori: valid.kategori,
    ukuran: valid.ukuran,
    bahanAsal: valid.bahanAsal,
    harga: valid.harga,
    stok: stokAwal,
    status: statusAwal,
    foto: infoFoto.foto,
    fotoMime: infoFoto.fotoMime,
  });
}

export async function ubahProduk(pengguna, idParam, data = {}, file = null) {
  pastikanPenjahit(pengguna);
  const id = bacaId(idParam);

  const produkLama = await upcyclingRepo.cariById(id);
  if (!produkLama) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }
  if (Number(produkLama.penjahit_id) !== Number(pengguna.id)) {
    throw galat(403, 'Kamu hanya bisa mengubah produk upcycling milikmu sendiri');
  }

  const valid = periksaInputProduk(data, { partial: true });
  const infoFoto = ekstrakFoto(data, file);

  const stokBaru = valid.stok !== undefined ? valid.stok : Number(produkLama.stok);
  let statusBaru = valid.status ?? produkLama.status;
  if (stokBaru === 0 && statusBaru === 'tersedia') {
    statusBaru = 'habis';
  } else if (stokBaru > 0 && statusBaru === 'habis') {
    statusBaru = 'tersedia';
  }

  const terupdate = await upcyclingRepo.perbarui(id, {
    nama: valid.nama ?? produkLama.nama,
    deskripsi: valid.deskripsi ?? produkLama.deskripsi,
    kategori: valid.kategori ?? produkLama.kategori,
    ukuran: valid.ukuran ?? produkLama.ukuran,
    bahanAsal: valid.bahanAsal !== undefined ? valid.bahanAsal : produkLama.bahan_asal,
    harga: valid.harga !== undefined ? valid.harga : Number(produkLama.harga),
    stok: stokBaru,
    status: statusBaru,
    foto: infoFoto.foto,
    fotoMime: infoFoto.fotoMime,
    gantiFoto: infoFoto.adaFoto,
  });

  if (!terupdate) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }

  return terupdate;
}

export async function kelolaStokProduk(pengguna, idParam, data = {}) {
  pastikanPenjahit(pengguna);
  const id = bacaId(idParam);

  const produkLama = await upcyclingRepo.cariById(id);
  if (!produkLama) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }
  if (Number(produkLama.penjahit_id) !== Number(pengguna.id)) {
    throw galat(403, 'Kamu hanya bisa mengelola stok produk upcycling milikmu sendiri');
  }

  let selisih;
  const mentahSelisih = data.delta ?? data.jumlah;
  if (mentahSelisih !== undefined) {
    const delta = Number(mentahSelisih);
    if (!Number.isInteger(delta) || delta === 0 || delta < -10000 || delta > 10000) {
      throw galat(400, 'Perubahan stok harus berupa bilangan bulat bukan nol (-10000 sampai 10000)');
    }
    selisih = delta;
  } else if (data.stok !== undefined) {
    const stokBaru = Number(data.stok);
    if (!Number.isInteger(stokBaru) || stokBaru < 0 || stokBaru > 10000) {
      throw galat(400, 'Stok produk harus bilangan bulat 0 sampai 10000');
    }
    selisih = stokBaru - Number(produkLama.stok);
  } else {
    throw galat(400, 'Wajib menyertakan nilai stok atau delta/jumlah perubahan stok');
  }

  if (selisih === 0) {
    return produkLama;
  }

  const terupdate = await upcyclingRepo.sesuaikanStok(id, selisih);
  if (!terupdate) {
    throw galat(400, 'Stok tidak mencukupi atau melebihi batas yang diizinkan');
  }

  return terupdate;
}

export async function hapusProduk(pengguna, idParam) {
  pastikanPenjahit(pengguna);
  const id = bacaId(idParam);

  const produkLama = await upcyclingRepo.cariById(id);
  if (!produkLama) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }
  if (Number(produkLama.penjahit_id) !== Number(pengguna.id)) {
    throw galat(403, 'Kamu hanya bisa menghapus produk upcycling milikmu sendiri');
  }

  const terhapus = await upcyclingRepo.hapus(id);
  if (!terhapus) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }

  return { id };
}