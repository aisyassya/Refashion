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