import { Router } from 'express';
import {
  ambilFotoProduk,
  daftarProduk,
  daftarProdukSaya,
  detailProduk,
  hapusProduk,
  kelolaStok,
  tambahProduk,
  ubahProduk,
} from '../controllers/upcycling.controller.js';
import { wajibMasuk, wajibPeran } from '../middleware/auth.js';

const router = Router();

let uploadFotoMiddleware = (_req, _res, next) => next();
try {
  const { default: multer } = await import('multer');
  const uploader = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
  });
  uploadFotoMiddleware = (req, res, next) => {
    const contentType = String(req.headers['content-type'] || '');
    if (!contentType.includes('multipart/form-data')) {
      return next();
    }
    return uploader.single('foto')(req, res, next);
  };
} catch {
  // Jika multer belum terpasang, request JSON / base64 tetap berjalan normal
}

// Endpoint publik katalog & foto produk upcycling
router.get('/', daftarProduk);
router.get('/saya', wajibMasuk, wajibPeran('penjahit'), daftarProdukSaya);
router.get('/:id/foto', ambilFotoProduk);
router.get('/:id', detailProduk);

// Endpoint pengelolaan produk upcycling (khusus penjahit)
router.post(
  '/',
  wajibMasuk,
  wajibPeran('penjahit'),
  uploadFotoMiddleware,
  tambahProduk,
);
router.put(
  '/:id',
  wajibMasuk,
  wajibPeran('penjahit'),
  uploadFotoMiddleware,
  ubahProduk,
);
router.patch('/:id/stok', wajibMasuk, wajibPeran('penjahit'), kelolaStok);
router.delete('/:id', wajibMasuk, wajibPeran('penjahit'), hapusProduk);

export default router;git checkout fitur/pengelolaan-stok