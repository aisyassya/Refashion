<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';

const { pengguna } = useAuth();
const penjahit = computed(() => pengguna.value?.peran === 'penjahit');

const IKON = {
  baju: 'M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z',
  tas: 'M6 7h12l1 13H5zM9 7a3 3 0 016 0',
  jarum: 'M5 19L19 5m-3 0l3 3M7 17l-2 2',
  kantong: 'M3 4h2l2.4 11h10.2L20 7H6',
};

const menu = computed(() =>
  penjahit.value
    ? [
        { ke: '/keranjang-pakaian', ikon: 'kantong', judul: 'Keranjang pakaian rusak', teks: 'Pakaian rusak yang akan kamu beli sebagai bahan upcycling.' },
        { ke: '/pesanan-pakaian', ikon: 'baju', judul: 'Pesanan pakaian rusak', teks: 'Pakaian rusak yang sudah kamu pesan dan statusnya.' },
        { ke: '/produk-upcycling/transaksi', ikon: 'tas', judul: 'Penjualan upcycling', teks: 'Atur stok dan kelola pesanan masuk untuk produkmu.' },
        { ke: '/pesanan-jasa', ikon: 'jarum', judul: 'Pesanan jasa jahit', teks: 'Permintaan jasa jahit dari pelanggan.' },
        { ke: '/layanan-jahit/kelola', ikon: 'jarum', judul: 'Kelola layanan jahit', teks: 'Tambah, ubah, dan nonaktifkan layanan yang kamu tawarkan.' },
        { ke: '/portofolio/kelola', ikon: 'jarum', judul: 'Kelola portofolio', teks: 'Unggah foto karya agar pembeli percaya.' },
      ]
    : [
        { ke: '/produk-upcycling/transaksi', ikon: 'tas', judul: 'Keranjang dan pesanan upcycling', teks: 'Produk di keranjang dan riwayat pesananmu.' },
        { ke: '/pesanan-pakaian', ikon: 'baju', judul: 'Pesanan untuk pakaianmu', teks: 'Penjahit yang memesan pakaian rusak milikmu.' },
        { ke: '/pesanan-jasa', ikon: 'jarum', judul: 'Pesanan jasa jahit', teks: 'Jasa jahit yang kamu pesan dan statusnya.' },
      ],
);
</script>

<template>
  <div>
    <KepalaTransaksi judul="Pesanan dan keranjang" deskripsi="Semua transaksimu di ReFashion, dikumpulkan di satu tempat." />
    <div class="wadah trx-halaman">
      <ul class="pusat">
        <li v-for="m in menu" :key="m.ke">
          <RouterLink :to="m.ke">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="IKON[m.ikon]" /></svg>
            <h2>{{ m.judul }}</h2>
            <p>{{ m.teks }}</p>
            <span class="tombol-teks">Buka</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>
