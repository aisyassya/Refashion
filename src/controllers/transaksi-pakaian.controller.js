import * as transaksiService from '../services/transaksi-pakaian.service.js';

export async function lihatKeranjang(req, res, next) {
  try {
    const hasil = await transaksiService.lihatKeranjang(req.pengguna);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
}

export async function masukkanKeranjang(req, res, next) {
  try {
    const hasil = await transaksiService.masukkanKeranjang(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Pakaian rusak berhasil dimasukkan ke keranjang',
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}

export async function keluarkanKeranjang(req, res, next) {
  try {
    const hasil = await transaksiService.keluarkanKeranjang(
      req.pengguna,
      req.params.pakaianId ?? req.params.id,
    );
    res.json({
      pesan: 'Item berhasil dihapus dari keranjang',
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}

export async function beliLangsung(req, res, next) {
  try {
    const pesanan = await transaksiService.beliLangsung(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Pesanan pakaian rusak berhasil dibuat',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}

export async function checkoutKeranjang(req, res, next) {
  try {
    const pesananList = await transaksiService.checkoutKeranjang(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Checkout keranjang pakaian rusak berhasil',
      jumlah_pesanan: pesananList.length,
      pesanan: pesananList,
    });
  } catch (err) {
    next(err);
  }
}

export async function daftarPesananSaya(req, res, next) {
  try {
    const pesanan = await transaksiService.daftarPesananSaya(req.pengguna);
    res.json({ pesanan });
  } catch (err) {
    next(err);
  }
}

export async function detailPesanan(req, res, next) {
  try {
    const pesanan = await transaksiService.detailPesanan(
      req.pengguna,
      req.params.id ?? req.params.pesananId,
    );
    res.json({ pesanan });
  } catch (err) {
    next(err);
  }
}

export async function ubahStatusPesanan(req, res, next) {
  try {
    const pesanan = await transaksiService.ubahStatusPesanan(
      req.pengguna,
      req.params.id ?? req.params.pesananId,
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
