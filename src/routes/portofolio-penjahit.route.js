import { Router } from 'express';
import {
  buatPortofolioPenjahit,
  daftarPortofolioPenjahit,
  hapusPortofolioPenjahit,
} from '../controllers/portofolio-penjahit.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

router.get('/penjahit/:penjahitId', daftarPortofolioPenjahit);
router.post('/', wajibMasuk, wajibPeran('penjahit'), buatPortofolioPenjahit);
router.delete('/:id', wajibMasuk, wajibPeran('penjahit'), hapusPortofolioPenjahit);

export default router;
