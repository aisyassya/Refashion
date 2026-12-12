import { Router } from 'express';
import {
  buatLayananJahit,
  daftarLayananJahit,
  detailLayananJahit,
  hapusLayananJahit,
  layananSaya,
  ubahLayananJahit,
} from '../controllers/layanan-jahit.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

router.get('/', daftarLayananJahit);
router.get('/saya', wajibMasuk, wajibPeran('penjahit'), layananSaya);
router.get('/:id', detailLayananJahit);
router.post('/', wajibMasuk, wajibPeran('penjahit'), buatLayananJahit);
router.put('/:id', wajibMasuk, wajibPeran('penjahit'), ubahLayananJahit);
router.delete('/:id', wajibMasuk, wajibPeran('penjahit'), hapusLayananJahit);

export default router;
