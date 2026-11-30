import { Router } from 'express';
import * as c from '../controllers/notifikasi.controller.js';
import { wajibMasuk } from '../middleware/auth.js';

const router = Router();
router.use(wajibMasuk);

router.get('/', c.daftar);
router.get('/jumlah', c.jumlah);
router.patch('/baca-semua', c.bacaSemua);
router.patch('/:id/baca', c.baca);

export default router;
