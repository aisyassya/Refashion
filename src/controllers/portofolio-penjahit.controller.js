import * as portofolioService from '../services/portofolio-penjahit.service.js';

export async function daftarPortofolioPenjahit(req, res, next) {
  try {
    const portofolio = await portofolioService.ambilPortofolioPenjahit(req.params.penjahitId);
    res.json({ portofolio });
  } catch (err) {
    next(err);
  }
}

export async function buatPortofolioPenjahit(req, res, next) {
  try {
    const portofolio = await portofolioService.tambahPortofolioPenjahit(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Portofolio berhasil ditambahkan',
      portofolio,
    });
  } catch (err) {
    next(err);
  }
}

export async function hapusPortofolioPenjahit(req, res, next) {
  try {
    await portofolioService.hapusPortofolioPenjahit(req.pengguna, req.params.id);
    res.json({ pesan: 'Portofolio berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}
