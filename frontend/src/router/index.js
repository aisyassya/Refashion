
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
import KeranjangPakaian from '../views/KeranjangPakaian.vue';
import CheckoutPakaian from '../views/CheckoutPakaian.vue';
import PesananPakaian from '../views/PesananPakaian.vue';
import PesananJasa from '../views/PesananJasa.vue';
import ProdukUpcycling from '../views/ProdukUpcycling.vue';
import DetailProdukUpcycling from '../views/DetailProdukUpcycling.vue';
import FormProdukUpcycling from '../views/FormProdukUpcycling.vue';
import DaftarPenjahit from '../views/DaftarPenjahit.vue';
import DetailPenjahit from '../views/DetailPenjahit.vue';
import DaftarLayananJahit from '../views/DaftarLayananJahit.vue';
import DetailLayananJahit from '../views/DetailLayananJahit.vue';
import TransaksiUpcycling from '../views/TransaksiUpcycling.vue';
import PesananSaya from '../views/PesananSaya.vue';
import KelolaLayananJahit from '../views/KelolaLayananJahit.vue';
import KelolaPortofolio from '../views/KelolaPortofolio.vue';
import TimKami from '../views/TimKami.vue';
import { muatSesi, useAuth } from '../composables/useAuth';
import { periksaAkses } from '../lib/akses';

const halaman = (path, judul, meta = {}) => ({ path, component: SegeraHadir, meta: { judul, ...meta } });
const masukDulu = { wajibMasuk: true };
const pembeli = { peran: 'pembeli' };
const penjahit = { peran: 'penjahit' };

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Beranda },
    { path: '/tim', component: TimKami, meta: { judul: 'Tim Kami' } },
    { path: '/tentang', component: TentangKami, meta: { judul: 'Tentang Kami' } },
    { path: '/cara-kerja', component: CaraKerja, meta: { judul: 'Cara Kerja' } },

    // bagian aisyah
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

    // bagian hanifa: transaksi pakaian rusak & produk upcycling
    { path: '/keranjang-pakaian', component: KeranjangPakaian, meta: { judul: 'Keranjang Pakaian Rusak', ...penjahit } },
    { path: '/checkout-pakaian', component: CheckoutPakaian, meta: { judul: 'Checkout Pakaian Rusak', ...penjahit } },
    { path: '/pesanan', component: PesananSaya, meta: { judul: 'Pesanan dan Keranjang', ...masukDulu } },
    { path: '/pesanan-pakaian', component: PesananPakaian, meta: { judul: 'Pesanan Pakaian Rusak', ...masukDulu } },
    { path: '/pesanan-jasa', component: PesananJasa, meta: { judul: 'Pesanan Jasa Jahit', ...masukDulu } },
    { path: '/produk', component: ProdukUpcycling, meta: { judul: 'Produk Upcycling' } },
    { path: '/produk-upcycling', component: ProdukUpcycling, meta: { judul: 'Produk Upcycling' } },
    { path: '/produk-upcycling/tambah', component: FormProdukUpcycling, meta: { judul: 'Unggah Produk Upcycling', ...penjahit } },
    { path: '/produk-upcycling/transaksi', component: TransaksiUpcycling, meta: { judul: 'Keranjang & Pesanan Upcycling', ...masukDulu } },
    { path: '/produk-upcycling/:id', component: DetailProdukUpcycling, meta: { judul: 'Detail Produk Upcycling' } },
    { path: '/produk-upcycling/:id/edit', component: FormProdukUpcycling, meta: { judul: 'Edit Produk Upcycling', ...penjahit } },

    // bagian reza: keranjang, checkout, pesanan & penjualan upcycling
    { path: '/penjahit', component: DaftarPenjahit, meta: { judul: 'Daftar Penjahit' } },
    { path: '/penjahit/:id', component: DetailPenjahit, meta: { judul: 'Detail Penjahit' } },
    { path: '/layanan-jahit', component: DaftarLayananJahit, meta: { judul: 'Daftar Layanan Jahit' } },
    { path: '/portofolio/kelola', component: KelolaPortofolio, meta: { judul: 'Kelola Portofolio', ...penjahit } },
    { path: '/layanan-jahit/kelola', component: KelolaLayananJahit, meta: { judul: 'Kelola Layanan Jahit', ...penjahit } },
    { path: '/layanan-jahit/:id', component: DetailLayananJahit, meta: { judul: 'Detail Layanan Jahit' } },
    { path: '/jasa-jahit', component: DaftarLayananJahit, meta: { judul: 'Jasa Jahit' } },

    {
      path: '/:salah(.*)*',
      component: SegeraHadir,
      meta: { judul: 'Halaman tidak ditemukan', pesan: 'Periksa kembali alamat yang kamu buka.' },
    },
  ],
});

router.beforeEach(async (to) => {
  await muatSesi();
  return periksaAkses(to, useAuth().pengguna.value);
});

router.afterEach((to) => {
  document.title = to.meta.judul ? `${to.meta.judul} | ReFashion` : 'ReFashion';
});

export default router;
