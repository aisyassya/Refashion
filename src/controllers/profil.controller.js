import * as profilService from '../services/profil.service.js';

export async function ubah(req, res) {
  
  res.json({ pengguna: await profilService.perbarui(req.pengguna.id, req.body) });
}
