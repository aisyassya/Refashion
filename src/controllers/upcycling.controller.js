import * as upcyclingService from '../services/upcycling.service.js';

export async function daftarProduk(req, res, next) {
  try {
    const produk = await upcyclingService.daftarProduk(req.query);
    res.json({ produk });
  } catch (err) {
    next(err);
  }
}

export async function daftarProdukSaya(req, res, next) {
  try {
    const produk = await upcyclingService.daftarProdukSaya(req.pengguna);
    res.json({ produk });
  } catch (err) {
    next(err);
  }
}

export async function detailProduk(req, res, next) {
  try {
    const produk = await upcyclingService.detailProduk(req.params.id);
    res.json({ produk });
  } catch (err) {
    next(err);
  }
}

export async function ambilFotoProduk(req, res, next) {
  try {
    const foto = await upcyclingService.ambilFotoProduk(req.params.id);
    res.type(foto.mime).send(foto.buffer);
  } catch (err) {
    next(err);
  }
}

export async function tambahProduk(req, res, next) {
  try {
    const produk = await upcyclingService.tambahProduk(req.pengguna, req.body, req.file);
    res.status(201).json({
      pesan: 'Produk upcycling berhasil ditambahkan',
      produk,
    });
  } catch (err) {
    next(err);
  }
}

export async function ubahProduk(req, res, next) {
  try {
    const produk = await upcyclingService.ubahProduk(
      req.pengguna,
      req.params.id,
      req.body,
      req.file,
    );
    res.json({
      pesan: 'Produk upcycling berhasil diperbarui',
      produk,
    });
  } catch (err) {
    next(err);
  }
}

export async function kelolaStok(req, res, next) {
  try {
    const produk = await upcyclingService.kelolaStokProduk(
      req.pengguna,
      req.params.id,
      req.body,
    );
    res.json({
      pesan: 'Stok produk upcycling berhasil diperbarui',
      produk,
    });
  } catch (err) {
    next(err);
  }
}

export async function hapusProduk(req, res, next) {
  try {
    await upcyclingService.hapusProduk(req.pengguna, req.params.id);
    res.json({
      pesan: 'Produk upcycling berhasil dihapus',
    });
  } catch (err) {
    next(err);
  }
}
