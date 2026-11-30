import { Router } from 'express';
import { ubah } from '../controllers/profil.controller.js';
import { wajibMasuk } from '../middleware/auth.js';

const router = Router();

router.put('/', wajibMasuk, ubah);

export default router;
