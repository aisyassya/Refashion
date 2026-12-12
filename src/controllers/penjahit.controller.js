import * as penjahitService from '../services/penjahit.service.js';

export async function daftarPenjahit(req, res, next) {
  try {
    const penjahit = await penjahitService.ambilDaftarPenjahit(req.query);
    res.json({ penjahit });
  } catch (err) {
    next(err);
  }
}

export async function detailPenjahit(req, res, next) {
  try {
    const penjahit = await penjahitService.ambilDetailPenjahit(req.params.id);
    res.json({ penjahit });
  } catch (err) {
    next(err);
  }
}
