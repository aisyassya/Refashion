import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes.js';
import profilRoutes from './routes/profil.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import pakaianRoutes from './routes/pakaian.routes.js';
import transaksiPakaianRoutes from './routes/transaksi-pakaian.routes.js';
import upcyclingRoutes from './routes/upcycling.routes.js';
import transaksiUpcyclingRoutes from './routes/transaksi-upcycling.route.js';
import penjahitRoutes from './routes/penjahit.route.js';
import layananJahitRoutes from './routes/layanan-jahit.route.js';
import portofolioPenjahitRoutes from './routes/portofolio-penjahit.route.js';
import pesananJasaRoutes from './routes/pesanan-jasa.route.js';
import notifikasiRoutes from './routes/notifikasi.routes.js';
import healthRoutes from './routes/health.routes.js';
import { tanganiError } from './middleware/error.js';

const app = express();

app.use(helmet());
// Router pakaian-rusak dipasang SEBELUM express.json() karena memakai batas 2mb sendiri (foto)
app.use('/api/pakaian-rusak', pakaianRoutes);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API Refashion aktif' });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transaksi-pakaian', transaksiPakaianRoutes);
// Rute transaksi (/keranjang, /pesanan, ...) harus lebih dulu dari rute /:id milik katalog
app.use('/api/produk-upcycling', transaksiUpcyclingRoutes);
app.use('/api/produk-upcycling', upcyclingRoutes);
app.use('/api/penjahit', penjahitRoutes);
app.use('/api/layanan-jahit', layananJahitRoutes);
app.use('/api/portofolio-penjahit', portofolioPenjahitRoutes);
app.use('/api/pesanan-jasa', pesananJasaRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan' }));

const dist = fileURLToPath(new URL('../frontend/dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));
}

app.use(tanganiError);

export default app;