import * as pesananJasaService from '../services/pesanan-jasa.service.js';

export async function buatPesananJasa(req, res, next) {
  try {
    const pesanan = await pesananJasaService.buatPemesananJasa(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Pesanan jasa berhasil dikirim',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}

export async function riwayatPesananJasa(req, res, next) {
  try {
    const pesanan = await pesananJasaService.ambilRiwayatPesananJasa(req.pengguna);
    res.json({ pesanan });
  } catch (err) {
    next(err);
  }
}