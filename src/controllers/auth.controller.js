import * as authService from '../services/auth.service.js';

export async function daftar(req, res) {
  res.status(201).json(await authService.daftar(req.body));
}

export async function masuk(req, res) {
  res.json(await authService.masuk(req.body));
}

export function saya(req, res) {
  res.json({ pengguna: req.pengguna });
}
