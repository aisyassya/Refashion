import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes.js';
import profilRoutes from './routes/profil.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import pakaianRoutes from './routes/pakaian.routes.js';
import notifikasiRoutes from './routes/notifikasi.routes.js';
import healthRoutes from './routes/health.routes.js';
import { tanganiError } from './middleware/error.js';

const app = express();

app.use(helmet());
// Dipasang sebelum express.json() karena batas ukurannya lebih besar (ada foto)
app.use('/api/pakaian-rusak', pakaianRoutes);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan' }));

// Setelah `npm run build`, Express juga menyajikan tampilan Vue.
const dist = fileURLToPath(new URL('../frontend/dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));
}

app.use(tanganiError);

export default app;
