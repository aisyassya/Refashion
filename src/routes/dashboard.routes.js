import { Router } from 'express';
import { pembeli, penjahit } from '../controllers/dashboard.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

router.get('/pembeli', wajibMasuk, wajibPeran('pembeli'), pembeli);
router.get('/penjahit', wajibMasuk, wajibPeran('penjahit'), penjahit);

export default router;
