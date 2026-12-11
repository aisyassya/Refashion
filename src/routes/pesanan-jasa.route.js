import { Router } from 'express';
import {
  buatPesananJasa,
  fotoPesananJasa,
  riwayatPesananJasa,
  ubahPembayaranPesananJasa,
  ubahStatusPesananJasa,
} from '../controllers/pesanan-jasa.controller.js';
import { wajibMasuk } from '../middleware/auth.js';

const router = Router();

router.get('/', wajibMasuk, riwayatPesananJasa);
router.post('/', wajibMasuk, buatPesananJasa);
router.get('/:id/foto', wajibMasuk, fotoPesananJasa);
router.patch('/:id/status', wajibMasuk, ubahStatusPesananJasa);
router.patch('/:id/pembayaran', wajibMasuk, ubahPembayaranPesananJasa);

export default router;
