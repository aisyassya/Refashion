import { Router } from 'express';
import {
  buatLayananJahit,
  daftarLayananJahit,
  detailLayananJahit,
} from '../controllers/layanan-jahit.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

router.get('/', daftarLayananJahit);
router.get('/:id', detailLayananJahit);
router.post('/', wajibMasuk, wajibPeran('penjahit'), buatLayananJahit);

export default router;