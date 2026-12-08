import { Router } from 'express';
import {
  buatPesananJasa,
  riwayatPesananJasa,
  ubahStatusPesananJasa,
} from '../controllers/pesanan-jasa.controller.js';
import { wajibMasuk } from '../middleware/auth.js';

const router = Router();

router.get('/', wajibMasuk, riwayatPesananJasa);
router.post('/', wajibMasuk, buatPesananJasa);
router.patch('/:id/status', wajibMasuk, ubahStatusPesananJasa);

export default router;