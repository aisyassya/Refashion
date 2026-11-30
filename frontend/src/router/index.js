import { createRouter, createWebHistory } from 'vue-router';
import Beranda from '../views/Beranda.vue';
import TentangKami from '../views/TentangKami.vue';
import CaraKerja from '../views/CaraKerja.vue';
import SegeraHadir from '../views/SegeraHadir.vue';

// Halaman sementara. Ganti `component` saat halaman aslinya sudah dibuat.
const halaman = (path, judul) => ({ path, component: SegeraHadir, meta: { judul } });

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Beranda },
    { path: '/tentang', component: TentangKami, meta: { judul: 'Tentang Kami' } },
    { path: '/cara-kerja', component: CaraKerja, meta: { judul: 'Cara Kerja' } },

    // Anggota 1
    halaman('/masuk', 'Masuk'),
    halaman('/daftar', 'Daftar'),
    halaman('/profil', 'Profil'),
    halaman('/profil/edit', 'Edit Profil'),
    halaman('/dashboard/pembeli', 'Dashboard Pembeli'),
    halaman('/dashboard/penjahit', 'Dashboard Penjahit'),
    halaman('/notifikasi', 'Notifikasi'),
    halaman('/pakaian-rusak', 'Marketplace Pakaian Rusak'),
    halaman('/pakaian-rusak/tambah', 'Tambah Pakaian'),
    halaman('/pakaian-rusak/:id', 'Detail Pakaian Rusak'),
    halaman('/pakaian-rusak/:id/edit', 'Edit Pakaian'),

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

router.afterEach((to) => {
  document.title = to.meta.judul ? `${to.meta.judul} | ReFashion` : 'ReFashion';
});

export default router;
