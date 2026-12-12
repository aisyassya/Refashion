import { Router } from 'express';
import {
  daftarPenjahit,
  detailPenjahit,
} from '../controllers/penjahit.controller.js';

const router = Router();

router.get('/', daftarPenjahit);
router.get('/:id', detailPenjahit);

export default router;
