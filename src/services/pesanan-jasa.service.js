import { cobaKirimNotifikasi } from './notifikasi.service.js';
import { galat } from '../lib/galat.js';
import { bacaFotoJpeg } from '../lib/foto.js';
import * as layananRepo from '../repositories/layanan-jahit.repository.js';
import * as pesananJasaRepo from '../repositories/pesanan-jasa.repository.js';

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');
const TAUTAN = '/pesanan-jasa';
const METODE_PENGANTARAN = ['antar_toko', 'driver'];
const METODE_BAYAR = ['transfer_bank', 'qris', 'e_wallet', 'cod'];

function bacaId(nilai, pesan = 'ID tidak valid') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw galat(400, pesan);
  return id;
}


export async function buatPemesananJasa(pengguna, data = {}) {
  if (!pengguna) throw galat(401, 'Autentikasi diperlukan');
  if (pengguna.peran !== 'pembeli') throw galat(403, 'Hanya pembeli yang dapat memesan layanan jahit');

  const layananId = bacaId(data.layanan_id ?? data.layananId, 'Layanan jahit tidak valid');
  const layanan = await layananRepo.detailLayananJahitById(layananId);
  if (!layanan || layanan.status !== 'aktif') throw galat(404, 'Layanan jahit tidak ditemukan atau tidak aktif');
  if (Number(layanan.penjahit_id) === Number(pengguna.id)) throw galat(400, 'Tidak dapat memesan layanan milik sendiri');

  const jumlah = Number(data.jumlah ?? 1);
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 100) throw galat(400, 'Jumlah pesanan harus antara 1 sampai 100');

  const catatanPermintaan = teks(data.catatan_permintaan ?? data.catatanPermintaan);
  if (catatanPermintaan.length < 5) throw galat(400, 'Catatan permintaan wajib diisi minimal 5 karakter');
  const catatanUkuran = teks(data.catatan_ukuran ?? data.catatanUkuran) || null;

  if (!data.foto) throw galat(400, 'Foto barang yang akan dijahit wajib diunggah');
  const foto = bacaFotoJpeg(data.foto);

  const metodePengantaran = teks(data.metode_pengantaran);
  if (!METODE_PENGANTARAN.includes(metodePengantaran)) {
    throw galat(400, 'Pilih cara pengantaran: antar ke toko atau dijemput driver');
  }
  const alamatJemput = teks(data.alamat_jemput);
  if (metodePengantaran === 'driver' && alamatJemput.length < 10) {
    throw galat(400, 'Alamat penjemputan wajib diisi (minimal 10 karakter) untuk pengantaran driver');
  }

  const metodePembayaran = teks(data.metode_pembayaran);
  if (!METODE_BAYAR.includes(metodePembayaran)) throw galat(400, 'Metode pembayaran tidak valid');

  const totalHarga = Number(layanan.harga_mulai) * jumlah;
  if (!Number.isSafeInteger(totalHarga) || totalHarga < 0 || totalHarga > 2147483647) {
    throw galat(400, 'Total harga tidak valid');
  }

  const pesanan = await pesananJasaRepo.buatPesananJasa({
    layananId: layanan.id,
    pembeliId: pengguna.id,
    penjahitId: layanan.penjahit_id,
    jumlah,
    catatanPermintaan,
    catatanUkuran,
    totalHarga,
    foto,
    metodePengantaran,
    alamatJemput: metodePengantaran === 'driver' ? alamatJemput : null,
    metodePembayaran,
  });

  await cobaKirimNotifikasi({
    penggunaId: layanan.penjahit_id,
    judul: 'Pesanan jasa jahit baru',
    pesan: `${pengguna.nama} memesan "${layanan.nama_layanan}". Cek foto barangnya lalu terima atau tolak.`,
    tautan: TAUTAN,
  });
  return pesanan;
}

export async function ambilRiwayatPesananJasa(pengguna) {
  if (!pengguna) throw galat(401, 'Autentikasi diperlukan');
  if (pengguna.peran === 'penjahit') return pesananJasaRepo.daftarPesananJasaPenjahit(pengguna.id);
  if (pengguna.peran === 'pembeli') return pesananJasaRepo.daftarPesananJasaPembeli(pengguna.id);
  throw galat(403, 'Peran akun tidak diizinkan');
}

async function ambilPesananMilik(pengguna, idParam) {
  if (!pengguna) throw galat(401, 'Autentikasi diperlukan');
  const id = bacaId(idParam, 'ID pesanan tidak valid');
  const pesanan = await pesananJasaRepo.cariPesananJasaById(id);
  if (!pesanan) throw galat(404, 'Pesanan jasa tidak ditemukan');
  const pihak = [pesanan.pembeli_id, pesanan.penjahit_id].map(Number);
  if (!pihak.includes(Number(pengguna.id))) throw galat(403, 'Kamu tidak memiliki akses ke pesanan ini');
  return pesanan;
}

// Alur status dijaga per peran. Status akhir tidak bisa diubah lagi.
const TRANSISI = {
  penjahit: {
    menunggu_konfirmasi: ['diterima', 'ditolak'],
    diterima: ['dikerjakan'],
    dikerjakan: ['selesai'],
  },
  pembeli: {
    menunggu_konfirmasi: ['dibatalkan'],
    diterima: ['dibatalkan'],
  },
};
const NOTIF_STATUS = {
  diterima: ['Pesanan jasa diterima', 'Penjahit menerima pesanan jasa jahit kamu. Antar barangnya sesuai cara yang kamu pilih.'],
  ditolak: ['Pesanan jasa ditolak', 'Maaf, pesanan jasa jahit kamu ditolak oleh penjahit.'],
  dikerjakan: ['Pesanan mulai dikerjakan', 'Barang kamu sudah diterima dan mulai dikerjakan.'],
  selesai: ['Pesanan jasa selesai', 'Jahitan kamu sudah selesai.'],
  dibatalkan: ['Pesanan jasa dibatalkan', 'Pembeli membatalkan pesanan jasa jahit.'],
};

export async function ubahStatusPesananJasa(pengguna, idParam, data = {}) {
  const pesanan = await ambilPesananMilik(pengguna, idParam);
  const statusBaru = teks(data.status);
  const peran = Number(pesanan.penjahit_id) === Number(pengguna.id) ? 'penjahit' : 'pembeli';

  if (['selesai', 'ditolak', 'dibatalkan'].includes(pesanan.status)) {
    throw galat(409, 'Pesanan ini sudah final dan tidak bisa diubah');
  }
  if (!TRANSISI[peran][pesanan.status]?.includes(statusBaru)) {
    throw galat(400, 'Perubahan status pesanan tidak diizinkan');
  }

  const hasil = await pesananJasaRepo.perbaruiStatusPesananJasa(pesanan.id, statusBaru);
  const [judul, pesan] = NOTIF_STATUS[statusBaru];
  await cobaKirimNotifikasi({
    penggunaId: peran === 'penjahit' ? pesanan.pembeli_id : pesanan.penjahit_id,
    judul, pesan, tautan: TAUTAN,
  });
  return hasil;
}


export async function ubahPembayaranPesananJasa(pengguna, idParam, data = {}) {
  const pesanan = await ambilPesananMilik(pengguna, idParam);
  const peran = Number(pesanan.penjahit_id) === Number(pengguna.id) ? 'penjahit' : 'pembeli';

  if (teks(data.status_pembayaran) !== 'dibayar') throw galat(400, 'Status pembayaran tidak valid');
  if (['ditolak', 'dibatalkan'].includes(pesanan.status)) throw galat(409, 'Pesanan ini sudah dibatalkan atau ditolak');
  if (pesanan.status_pembayaran === 'dibayar') throw galat(409, 'Pembayaran sudah dikonfirmasi');
  if (peran === 'pembeli' && pesanan.metode_pembayaran === 'cod') {
    throw galat(403, 'Pembayaran di tempat dikonfirmasi oleh penjahit');
  }

  const hasil = await pesananJasaRepo.perbaruiPembayaranPesananJasa(pesanan.id, 'dibayar');
  await cobaKirimNotifikasi({
    penggunaId: peran === 'penjahit' ? pesanan.pembeli_id : pesanan.penjahit_id,
    judul: peran === 'penjahit' ? 'Pembayaran dikonfirmasi' : 'Pembeli sudah membayar',
    pesan: peran === 'penjahit' ? 'Penjahit sudah mengonfirmasi pembayaran jasa jahit kamu.' : 'Pembeli menandai pesanan jasa sudah dibayar. Silakan cek dan konfirmasi.',
    tautan: TAUTAN,
  });
  return hasil;
}

export async function ambilFotoPesananJasa(pengguna, idParam) {
  await ambilPesananMilik(pengguna, idParam);
  const baris = await pesananJasaRepo.fotoPesananJasa(bacaId(idParam, 'ID pesanan tidak valid'));
  if (!baris?.foto_barang) throw galat(404, 'Foto tidak ditemukan');
  return baris.foto_barang;
}
