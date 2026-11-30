import { createRouter, createWebHistory } from 'vue-router';
import Beranda from '../views/Beranda.vue';
import TentangKami from '../views/TentangKami.vue';
import CaraKerja from '../views/CaraKerja.vue';
import SegeraHadir from '../views/SegeraHadir.vue';
import Masuk from '../views/Masuk.vue';
import Daftar from '../views/Daftar.vue';
import Profil from '../views/Profil.vue';
import EditProfil from '../views/EditProfil.vue';
import DashboardPembeli from '../views/DashboardPembeli.vue';
import DashboardPenjahit from '../views/DashboardPenjahit.vue';
import PakaianRusak from '../views/PakaianRusak.vue';
import DetailPakaian from '../views/DetailPakaian.vue';
import FormPakaian from '../views/FormPakaian.vue';
import Notifikasi from '../views/Notifikasi.vue';
import { muatSesi, useAuth } from '../composables/useAuth';
import { periksaAkses } from '../lib/akses';

// Halaman sementara. Ganti `component` saat halaman aslinya sudah dibuat.
// meta tambahan: wajibMasuk (harus login) atau peran ('pembeli' / 'penjahit')
const halaman = (path, judul, meta = {}) => ({ path, component: SegeraHadir, meta: { judul, ...meta } });
const masukDulu = { wajibMasuk: true };
const pembeli = { peran: 'pembeli' };
const penjahit = { peran: 'penjahit' };

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Beranda },
    { path: '/tentang', component: TentangKami, meta: { judul: 'Tentang Kami' } },
    { path: '/cara-kerja', component: CaraKerja, meta: { judul: 'Cara Kerja' } },

    // Anggota 1
    { path: '/masuk', component: Masuk, meta: { judul: 'Masuk', khususTamu: true } },
    { path: '/daftar', component: Daftar, meta: { judul: 'Daftar', khususTamu: true } },
    { path: '/profil', component: Profil, meta: { judul: 'Profil', ...masukDulu } },
    { path: '/profil/edit', component: EditProfil, meta: { judul: 'Edit Profil', ...masukDulu } },
    { path: '/dashboard/pembeli', component: DashboardPembeli, meta: { judul: 'Dashboard Pembeli', ...pembeli } },
    { path: '/dashboard/penjahit', component: DashboardPenjahit, meta: { judul: 'Dashboard Penjahit', ...penjahit } },
    { path: '/notifikasi', component: Notifikasi, meta: { judul: 'Notifikasi', ...masukDulu } },
    { path: '/pakaian-rusak', component: PakaianRusak, meta: { judul: 'Pakaian Rusak' } },
    { path: '/pakaian-rusak/saya', component: PakaianRusak, meta: { judul: 'Pakaian Saya', milikSaya: true, ...pembeli } },
    { path: '/pakaian-rusak/tambah', component: FormPakaian, meta: { judul: 'Tambah Pakaian', ...pembeli } },
    { path: '/pakaian-rusak/:id', component: DetailPakaian, meta: { judul: 'Detail Pakaian Rusak' } },
    { path: '/pakaian-rusak/:id/edit', component: FormPakaian, meta: { judul: 'Edit Pakaian', ...pembeli } },
    {
      path: '/akses-ditolak',
      component: SegeraHadir,
      meta: { judul: 'Akses ditolak', pesan: 'Halaman ini untuk jenis akun yang lain.' },
    },

    // Dilanjutkan Anggota 2 (Hanifa)
    halaman('/produk', 'Produk Upcycling'),

    // Dilanjutkan Anggota 3 (Reza)
    halaman('/jasa-jahit', 'Jasa Jahit'),

    {
      path: '/:salah(.*)*',
      component: SegeraHadir,
      meta: { judul: 'Halaman tidak ditemukan', pesan: 'Periksa kembali alamat yang kamu buka.' },
    },
  ],
});

// Dijalankan setiap pindah halaman
router.beforeEach(async (to) => {
  await muatSesi();
  return periksaAkses(to, useAuth().pengguna.value);
});

router.afterEach((to) => {
  document.title = to.meta.judul ? `${to.meta.judul} | ReFashion` : 'ReFashion';
});

export default router;
