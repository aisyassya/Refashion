import * as layananService from '../services/layanan-jahit.service.js';

export async function daftarLayananJahit(req, res, next) {
  try {
    const layanan = await layananService.ambilDaftarLayananJahit(req.query);
    res.json({ layanan });
  } catch (err) {
    next(err);
  }
}

export async function detailLayananJahit(req, res, next) {
  try {
    const layanan = await layananService.ambilDetailLayananJahit(req.params.id);
    res.json({ layanan });
  } catch (err) {
    next(err);
  }
}

export async function buatLayananJahit(req, res, next) {
  try {
    const layanan = await layananService.tambahLayananJahit(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Layanan jahit berhasil ditambahkan',
      layanan,
    });
  } catch (err) {
    next(err);
  }
}

export async function layananSaya(req, res, next) {
  try {
    const layanan = await layananService.daftarLayananSaya(req.pengguna);
    res.json({ layanan });
  } catch (err) {
    next(err);
  }
}

export async function ubahLayananJahit(req, res, next) {
  try {
    const layanan = await layananService.ubahLayananJahit(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Layanan jahit berhasil diperbarui', layanan });
  } catch (err) {
    next(err);
  }
}

export async function hapusLayananJahit(req, res, next) {
  try {
    await layananService.hapusLayananJahit(req.pengguna, req.params.id);
    res.json({ pesan: 'Layanan jahit berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}
