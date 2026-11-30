import * as profilService from '../services/profil.service.js';

export async function ubah(req, res) {
  // id selalu diambil dari token, bukan dari kiriman browser
  res.json({ pengguna: await profilService.perbarui(req.pengguna.id, req.body) });
}
