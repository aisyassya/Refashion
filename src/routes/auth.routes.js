import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { daftar, masuk, saya } from '../controllers/auth.controller.js';
import { wajibMasuk } from '../middleware/auth.js';

// Membatasi percobaan gagal supaya password tidak bisa ditebak terus-menerus
const batas = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { pesan: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' },
});

const router = Router();

router.post('/daftar', batas, daftar);
router.post('/masuk', batas, masuk);
router.get('/saya', wajibMasuk, saya);

export default router;
