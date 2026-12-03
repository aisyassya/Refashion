import { Router } from 'express';
import {
  beliLangsung,
  checkoutKeranjang,
  daftarPesananSaya,
  detailPesanan,
  keluarkanKeranjang,
  lihatKeranjang,
  masukkanKeranjang,
  ubahStatusPesanan,
} from '../controllers/transaksi-pakaian.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

// Keranjang pakaian rusak (khusus penjahit)
router.get('/keranjang', wajibMasuk, wajibPeran('penjahit'), lihatKeranjang);
router.post('/keranjang', wajibMasuk, wajibPeran('penjahit'), masukkanKeranjang);
router.delete(
  '/keranjang/:pakaianId',
  wajibMasuk,
  wajibPeran('penjahit'),
  keluarkanKeranjang,
);

// Checkout & beli langsung pakaian rusak (khusus penjahit)
router.post('/beli-langsung', wajibMasuk, wajibPeran('penjahit'), beliLangsung);
router.post('/checkout', wajibMasuk, wajibPeran('penjahit'), checkoutKeranjang);

// Daftar, detail, dan pembaruan status pesanan pakaian rusak
router.get('/pesanan', wajibMasuk, daftarPesananSaya);
router.get('/pesanan/:id', wajibMasuk, detailPesanan);
router.patch('/pesanan/:id/status', wajibMasuk, ubahStatusPesanan);

export default router;