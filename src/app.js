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

const produksi = process.env.NODE_ENV === 'production';
const lompatan = process.env.TRUST_PROXY_HOPS ?? (produksi || process.env.RAILWAY_ENVIRONMENT_NAME ? '1' : '0');
if (!['0', '1', '2'].includes(lompatan)) {
  throw new Error('TRUST_PROXY_HOPS wajib 0, 1, atau 2.');
}
app.set('trust proxy', Number(lompatan));
app.disable('x-powered-by');

const lewatProxy = Number(lompatan) > 0;

app.use(helmet({
  strictTransportSecurity: lewatProxy ? { maxAge: 15552000, includeSubDomains: false } : false,
  contentSecurityPolicy: {
    directives: {
      'img-src': ["'self'", 'data:', 'blob:'],
      upgradeInsecureRequests: lewatProxy ? [] : null,
    },
  },
}));

app.use('/api/pakaian-rusak', pakaianRoutes);
app.use(express.json({ limit: '2mb' }));

app.get('/healthz', (req, res) => res.json({ status: 'ok' }));
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transaksi-pakaian', transaksiPakaianRoutes);

app.use('/api/produk-upcycling', transaksiUpcyclingRoutes);
app.use('/api/produk-upcycling', upcyclingRoutes);
app.use('/api/penjahit', penjahitRoutes);
app.use('/api/layanan-jahit', layananJahitRoutes);
app.use('/api/portofolio-penjahit', portofolioPenjahitRoutes);
app.use('/api/pesanan-jasa', pesananJasaRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan' }));

const dist = fileURLToPath(new URL('../frontend/dist', import.meta.url));
if (!existsSync(dist)) {
  app.get('/', (req, res) => res.json({ status: 'ok', message: 'API Refashion aktif' }));
} else {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));
}

app.use(tanganiError);

export default app;
