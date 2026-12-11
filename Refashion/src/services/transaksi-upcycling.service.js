import { galat } from '../lib/galat.js';
import * as upcyclingRepo from '../repositories/upcycling.repository.js';
import * as transaksiRepo from '../repositories/transaksi-upcycling.repository.js';
import { cobaKirimNotifikasi } from './notifikasi.service.js';

const TAUTAN_TRANSAKSI = '/produk-upcycling/transaksi';
const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const METODE_PEMBAYARAN_VALID = [
  'transfer_bank',
  'qris',
  'ewallet',
  'cod',
];

const STATUS_PEMBAYARAN_VALID = [
  'menunggu_pembayaran',
  'dibayar',
  'gagal',
];

const teks = (nilai) => (typeof nilai === 'string' ? nilai.trim() : '');

function bacaId(nilai, pesan = 'Data tidak ditemukan') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw galat(404, pesan);
  }
  return id;
}

function pastikanLogin(pengguna) {
  if (!pengguna) {
    throw galat(401, 'Autentikasi diperlukan');
  }
}

function pastikanPembeli(pengguna) {
  pastikanLogin(pengguna);
  if (pengguna.peran !== 'pembeli') {
    throw galat(403, 'Hanya akun pembeli yang dapat melakukan aksi ini');
  }
}

export async function ambilKeranjang(pengguna) {
  pastikanPembeli(pengguna);
  const items = await transaksiRepo.lihatKeranjang(pengguna.id);
  const totalHarga = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
  const totalItem = items.reduce((sum, item) => sum + Number(item.jumlah || 0), 0);

  return {
    items,
    total_item: totalItem,
    total_harga: totalHarga,
  };
}

export async function tambahItemKeranjang(pengguna, data = {}) {
  pastikanPembeli(pengguna);
  const produkId = bacaId(data.produk_id ?? data.produkId, 'Produk upcycling tidak ditemukan');
  const jumlah = Number(data.jumlah ?? 1);

  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 1000) {
    throw galat(400, 'Jumlah item minimal 1');
  }

  const produk = await upcyclingRepo.cariById(produkId);
  if (!produk) {
    throw galat(404, 'Produk upcycling tidak ditemukan');
  }
  if (Number(produk.penjahit_id) === Number(pengguna.id)) {
    throw galat(400, 'Tidak bisa memasukkan produk milik sendiri ke keranjang');
  }
  if (produk.status !== 'tersedia' || Number(produk.stok) < jumlah) {
    throw galat(400, 'Produk tidak tersedia atau stok tidak mencukupi');
  }

  const item = await transaksiRepo.tambahKeKeranjang(pengguna.id, produkId, jumlah);
  return item;
}

export async function perbaruiItemKeranjang(pengguna, idParam, data = {}) {
  pastikanPembeli(pengguna);
  const id = bacaId(idParam, 'Item keranjang tidak ditemukan');
  const jumlah = Number(data.jumlah);

  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 1000) {
    throw galat(400, 'Jumlah item minimal 1');
  }

  const keranjang = await transaksiRepo.lihatKeranjang(pengguna.id);
  const item = keranjang.find((baris) => Number(baris.id) === id);
  if (!item) {
    throw galat(404, 'Item keranjang tidak ditemukan');
  }
  if (item.status !== 'tersedia' || Number(item.stok) < jumlah) {
    throw galat(400, `Jumlah melebihi stok produk (tersisa ${item.stok})`);
  }

  return transaksiRepo.ubahJumlahKeranjang(id, pengguna.id, jumlah);
}

export async function hapusKeranjang(pengguna, idParam) {
  pastikanPembeli(pengguna);
  const id = bacaId(idParam, 'Item keranjang tidak ditemukan');

  const terhapus = await transaksiRepo.hapusItemKeranjang(id, pengguna.id);
  if (!terhapus) {
    throw galat(404, 'Item keranjang tidak ditemukan');
  }

  return { id };
}

export async function checkoutKeranjang(pengguna, data = {}) {
  pastikanPembeli(pengguna);

  const alamatPengiriman = teks(data.alamat_pengiriman ?? data.alamatPengiriman ?? pengguna.alamat);
  if (alamatPengiriman.length < 5) {
    throw galat(400, 'Alamat pengiriman wajib diisi minimal 5 karakter');
  }

  const metodePembayaran = teks(data.metode_pembayaran ?? data.metodePembayaran).toLowerCase();
  if (!METODE_PEMBAYARAN_VALID.includes(metodePembayaran)) {
    throw galat(400, 'Metode pembayaran tidak valid (transfer_bank, qris, ewallet, cod)');
  }

  const catatan = teks(data.catatan) || null;
  const statusPembayaran = metodePembayaran === 'cod' ? 'menunggu_pembayaran' : 'dibayar';

  const daftarPesanan = await transaksiRepo.buatPesananCheckout({
    pembeliId: pengguna.id,
    alamatPengiriman,
    metodePembayaran,
    catatan,
    statusPembayaran,
  });

  for (const pesanan of daftarPesanan) {
    await cobaKirimNotifikasi({
      penggunaId: pesanan.penjahit_id,
      judul: 'Pesanan upcycling baru',
      pesan: `${pengguna.nama} memesan produkmu (${pesanan.kode_pesanan}, ${rupiah(pesanan.total_harga)}). Segera konfirmasi pesanan.`,
      tautan: TAUTAN_TRANSAKSI,
    });
  }

  return daftarPesanan;
}

export async function konfirmasiPembayaran(pengguna, idParam, data = {}) {
  pastikanLogin(pengguna);
  const id = bacaId(idParam, 'Pesanan upcycling tidak ditemukan');

  const pesanan = await transaksiRepo.cariPesananById(id);
  if (!pesanan) {
    throw galat(404, 'Pesanan upcycling tidak ditemukan');
  }

  const adalahPembeli = Number(pesanan.pembeli_id) === Number(pengguna.id);
  const adalahPenjahit = Number(pesanan.penjahit_id) === Number(pengguna.id);
  if (!adalahPembeli && !adalahPenjahit) {
    throw galat(403, 'Kamu tidak berhak mengubah status pembayaran pesanan ini');
  }

  const statusBaru = teks(data.status_pembayaran ?? data.statusPembayaran ?? 'dibayar').toLowerCase();
  if (!STATUS_PEMBAYARAN_VALID.includes(statusBaru)) {
    throw galat(400, 'Status pembayaran tidak valid');
  }
  if (pesanan.status_pesanan === 'dibatalkan') {
    throw galat(409, 'Pesanan sudah dibatalkan');
  }
  // Pembeli hanya boleh menandai pembayarannya sendiri sebagai dibayar (bukan COD).
  if (adalahPembeli && !adalahPenjahit) {
    if (statusBaru !== 'dibayar' || pesanan.metode_pembayaran === 'cod') {
      throw galat(403, 'Status pembayaran ini hanya bisa diubah oleh penjahit');
    }
  }

  const terupdate = await transaksiRepo.perbaruiPembayaran(id, {
    statusPembayaran: statusBaru,
  });

  const penerima = adalahPenjahit ? pesanan.pembeli_id : pesanan.penjahit_id;
  await cobaKirimNotifikasi({
    penggunaId: penerima,
    judul: 'Status pembayaran diperbarui',
    pesan: `Pembayaran pesanan ${pesanan.kode_pesanan} kini: ${statusBaru.replace(/_/g, ' ')}.`,
    tautan: TAUTAN_TRANSAKSI,
  });

  return terupdate;
}

export async function daftarPesananSaya(pengguna) {
  pastikanPembeli(pengguna);
  return transaksiRepo.daftarPesananPembeli(pengguna.id);
}

export async function daftarPenjualanSaya(pengguna) {
  pastikanLogin(pengguna);
  if (pengguna.peran !== 'penjahit') {
    throw galat(403, 'Hanya akun penjahit yang dapat melihat riwayat penjualan');
  }
  return transaksiRepo.daftarRiwayatPenjualan(pengguna.id);
}
const STATUS_PESANAN_VALID = [
  'menunggu_konfirmasi',
  'dikonfirmasi',
  'dikirim',
  'selesai',
  'dibatalkan',
];

export async function ubahStatusPesanan(pengguna, idParam, data = {}) {
  pastikanLogin(pengguna);
  const id = bacaId(idParam, 'Pesanan upcycling tidak ditemukan');

  const pesanan = await transaksiRepo.cariPesananById(id);
  if (!pesanan) {
    throw galat(404, 'Pesanan upcycling tidak ditemukan');
  }

  const adalahPenjahit = Number(pesanan.penjahit_id) === Number(pengguna.id);
  const adalahPembeli = Number(pesanan.pembeli_id) === Number(pengguna.id);
  const statusBaru = teks(data.status_pesanan ?? data.statusPesanan).toLowerCase();

  if (!STATUS_PESANAN_VALID.includes(statusBaru)) {
    throw galat(
      400,
      'Status pesanan tidak valid (menunggu_konfirmasi, dikonfirmasi, dikirim, selesai, dibatalkan)',
    );
  }
  if (!adalahPenjahit && !adalahPembeli) {
    throw galat(403, 'Kamu tidak berhak mengubah status pesanan ini');
  }
  if (['selesai', 'dibatalkan'].includes(pesanan.status_pesanan)) {
    throw galat(409, `Pesanan sudah ${pesanan.status_pesanan}, statusnya tidak bisa diubah lagi`);
  }

  // Alur status: penjahit mengonfirmasi lalu mengirim; pembeli menyelesaikan; keduanya bisa membatalkan sebelum dikirim.
  const TRANSISI_PENJAHIT = {
    menunggu_konfirmasi: ['dikonfirmasi', 'dibatalkan'],
    dikonfirmasi: ['dikirim', 'dibatalkan'],
  };
  const TRANSISI_PEMBELI = {
    menunggu_konfirmasi: ['dibatalkan'],
    dikonfirmasi: ['dibatalkan'],
    dikirim: ['selesai'],
  };
  const peranPengubah = adalahPenjahit ? 'penjahit' : 'pembeli';
  const boleh = (adalahPenjahit ? TRANSISI_PENJAHIT : TRANSISI_PEMBELI)[pesanan.status_pesanan] || [];
  if (!boleh.includes(statusBaru)) {
    throw galat(
      403,
      statusBaru === 'selesai' && adalahPenjahit
        ? 'Konfirmasi pesanan selesai dilakukan oleh pembeli'
        : `Sebagai ${peranPengubah}, kamu tidak bisa mengubah pesanan dari "${pesanan.status_pesanan}" ke "${statusBaru}"`,
    );
  }

  const noResi = teks(data.no_resi ?? data.noResi) || null;

  const hasil = await transaksiRepo.perbaruiStatusPesanan(id, {
    statusPesanan: statusBaru,
    noResi,
  });

  const LABEL = {
    dikonfirmasi: 'dikonfirmasi penjahit',
    dikirim: `dikirim${noResi ? ` (resi ${noResi})` : ''}`,
    selesai: 'diselesaikan pembeli',
    dibatalkan: 'dibatalkan',
  };
  await cobaKirimNotifikasi({
    penggunaId: adalahPenjahit ? pesanan.pembeli_id : pesanan.penjahit_id,
    judul: 'Status pesanan upcycling berubah',
    pesan: `Pesanan ${pesanan.kode_pesanan} ${LABEL[statusBaru] || statusBaru}.`,
    tautan: TAUTAN_TRANSAKSI,
  });

  return hasil;
}