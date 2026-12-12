import * as transaksiService from '../services/transaksi-upcycling.service.js';

export async function ambilKeranjang(req, res, next) {
  try {
    const data = await transaksiService.ambilKeranjang(req.pengguna);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function tambahKeranjang(req, res, next) {
  try {
    const item = await transaksiService.tambahItemKeranjang(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Produk upcycling berhasil ditambahkan ke keranjang',
      item,
    });
  } catch (err) {
    next(err);
  }
}

export async function ubahKeranjang(req, res, next) {
  try {
    const item = await transaksiService.perbaruiItemKeranjang(
      req.pengguna,
      req.params.id,
      req.body,
    );
    res.json({
      pesan: 'Jumlah item keranjang berhasil diperbarui',
      item,
    });
  } catch (err) {
    next(err);
  }
}

export async function hapusKeranjang(req, res, next) {
  try {
    await transaksiService.hapusKeranjang(req.pengguna, req.params.id);
    res.json({
      pesan: 'Item keranjang berhasil dihapus',
    });
  } catch (err) {
    next(err);
  }
}

export async function checkout(req, res, next) {
  try {
    const pesanan = await transaksiService.checkoutKeranjang(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Checkout produk upcycling berhasil',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}

export async function konfirmasiPembayaran(req, res, next) {
  try {
    const pesanan = await transaksiService.konfirmasiPembayaran(
      req.pengguna,
      req.params.id,
      req.body,
    );
    res.json({
      pesan: 'Status pembayaran berhasil diperbarui',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}
export async function pesananSaya(req, res, next) {
  try {
    const pesanan = await transaksiService.daftarPesananSaya(req.pengguna);
    res.json({ pesanan });
  } catch (err) {
    next(err);
  }
}

export async function riwayatPenjualan(req, res, next) {
  try {
    const penjualan = await transaksiService.daftarPenjualanSaya(req.pengguna);
    res.json({ penjualan });
  } catch (err) {
    next(err);
  }
}
export async function ubahStatusPesanan(req, res, next) {
  try {
    const pesanan = await transaksiService.ubahStatusPesanan(
      req.pengguna,
      req.params.id,
      req.body,
    );
    res.json({
      pesan: 'Status pesanan berhasil diperbarui',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}
