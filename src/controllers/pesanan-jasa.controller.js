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
export async function ubahStatusPesananJasa(req, res, next) {
  try {
    const pesanan = await pesananJasaService.ubahStatusPesananJasa(
      req.pengguna,
      req.params.id,
      req.body,
    );

    res.json({
      pesan: 'Status pesanan jasa berhasil diperbarui',
      pesanan,
    });
  } catch (err) {
    next(err);
  }
}