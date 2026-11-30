import * as service from '../services/pakaian.service.js';

export async function daftar(req, res) {
  res.json({ pakaian: await service.daftar(req.query.cari) });
}

export async function milik(req, res) {
  res.json({ pakaian: await service.milik(req.pengguna.id) });
}

export async function detail(req, res) {
  res.json({ pakaian: await service.detail(req.params.id) });
}

export async function foto(req, res) {
  const isi = await service.foto(req.params.id);
  res.set('Cache-Control', 'public, max-age=3600').type('image/jpeg').send(isi);
}

export async function tambah(req, res) {
  res.status(201).json({ pakaian: await service.tambah(req.pengguna.id, req.body) });
}

export async function ubah(req, res) {
  res.json({ pakaian: await service.ubah(req.params.id, req.pengguna.id, req.body) });
}

export async function hapus(req, res) {
  await service.hapus(req.params.id, req.pengguna.id);
  res.json({ pesan: 'Pakaian dihapus' });
}
