import { Router } from 'express';
import {
  ambilKeranjang,
  checkout,
  hapusKeranjang,
  konfirmasiPembayaran,
  pesananSaya,
  riwayatPenjualan,
  tambahKeranjang,
  ubahKeranjang,
  ubahStatusPesanan,
} from '../controllers/transaksi-upcycling.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

router.get('/keranjang', wajibMasuk, wajibPeran('pembeli'), ambilKeranjang);
router.post('/keranjang', wajibMasuk, wajibPeran('pembeli'), tambahKeranjang);
router.patch('/keranjang/:id', wajibMasuk, wajibPeran('pembeli'), ubahKeranjang);
router.delete('/keranjang/:id', wajibMasuk, wajibPeran('pembeli'), hapusKeranjang);

router.post('/checkout', wajibMasuk, wajibPeran('pembeli'), checkout);
router.get('/pesanan/saya', wajibMasuk, wajibPeran('pembeli'), pesananSaya);
router.get('/penjualan/saya', wajibMasuk, wajibPeran('penjahit'), riwayatPenjualan);
router.patch('/pesanan/:id/pembayaran', wajibMasuk, konfirmasiPembayaran);
router.patch('/pesanan/:id/status', wajibMasuk, ubahStatusPesanan);

export default router;
