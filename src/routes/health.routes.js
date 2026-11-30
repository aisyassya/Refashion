import { Router } from 'express';
import { cekKesehatan } from '../controllers/health.controller.js';

const router = Router();

router.get('/', cekKesehatan);

export default router;
