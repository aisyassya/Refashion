import express, { Router } from 'express';
import * as c from '../controllers/pakaian.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();
const pemilik = [wajibMasuk, wajibPeran('pembeli')];
// Isi kiriman baru dibaca setelah pengguna terbukti boleh mengirim
const bacaFoto = express.json({ limit: '2mb' });

router.get('/', c.daftar);
router.get('/saya', pemilik, c.milik);
router.get('/:id', c.detail);
router.get('/:id/foto', c.foto);
router.post('/', pemilik, bacaFoto, c.tambah);
router.put('/:id', pemilik, bacaFoto, c.ubah);
router.delete('/:id', pemilik, c.hapus);

export default router;
