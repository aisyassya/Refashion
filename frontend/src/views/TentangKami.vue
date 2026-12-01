<script setup>
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const { pengguna } = useAuth();

const perjalanan = [
  { gambar: '/img/pakaian-rusak.svg', judul: 'Dari lemari', isi: 'Pakaian rusak atau tidak terpakai.' },
  { gambar: '/img/jahit.svg', judul: 'Ke tangan penjahit', isi: 'Diperbaiki, dipotong, dan didesain ulang.' },
  { gambar: '/img/produk.svg', judul: 'Jadi karya baru', isi: 'Produk yang kembali punya nilai ekonomi.' },
];

const peran = [
  { warna: 'jual', nama: 'Pemilik pakaian', isi: 'Menyalurkan pakaian yang tidak lagi dipakai, bukan membuangnya.' },
  { warna: 'beli', nama: 'Penjahit dan pelaku usaha', isi: 'Mendapat bahan baku dan membuka pasar yang lebih luas.' },
  { warna: 'jahit', nama: 'Konsumen', isi: 'Membeli produk desain ulang, memperbaiki, atau memesan pakaian.' },
];

const layanan = [
  'Jual beli pakaian bekas',
  'Penjualan pakaian rusak untuk bahan upcycling',
  'Reparasi pakaian',
  'Penjualan produk hasil desain ulang',
  'Pemesanan pakaian custom',
];
</script>

<template>
  <section class="kepala kepala-merah">
    <div class="wadah kepala-isi">
      <div>
        <h1>Tentang ReFashion</h1>
        <p class="pengantar">
          Satu ekosistem circular fashion yang menghubungkan pemilik pakaian, penjahit, dan konsumen.
        </p>
      </div>
      <img src="/img/hero.svg" alt="Rak berisi pakaian hasil upcycling" width="600" height="500" />
    </div>
  </section>

  <section class="wadah bagian">
    <h2>Perjalanan sehelai pakaian</h2>
    <ol class="perjalanan">
      <li v-for="p in perjalanan" :key="p.judul">
        <img :src="p.gambar" alt="" width="320" height="220" />
        <h3>{{ p.judul }}</h3>
        <p>{{ p.isi }}</p>
      </li>
    </ol>
  </section>

  <section class="pita">
    <div class="wadah">
      <h2>Untuk siapa</h2>
      <ul class="peran">
        <li v-for="p in peran" :key="p.nama" :class="'warna-' + p.warna">
          <h3>{{ p.nama }}</h3>
          <p>{{ p.isi }}</p>
        </li>
      </ul>
    </div>
  </section>

  <section class="wadah bagian layanan-tentang">
    <div>
      <h2>Yang bisa kamu lakukan</h2>
      <p>
        Pakaian yang sudah tidak terpakai dimanfaatkan kembali menjadi produk baru, sekaligus
        membuka peluang pasar bagi penjahit lokal.
      </p>
    </div>
    <ul>
      <li v-for="l in layanan" :key="l">{{ l }}</li>
    </ul>
  </section>

  <section class="wadah ajakan">
    <div>
      <h2>Ikut memutar ulang fashion</h2>
      <p>Mulai dari satu pakaian di lemarimu.</p>
    </div>
    <RouterLink v-if="!pengguna" to="/daftar" class="tombol tombol-kuning">Buat Akun</RouterLink>
    <RouterLink v-else to="/pakaian-rusak" class="tombol tombol-kuning">Lihat Pakaian Rusak</RouterLink>
  </section>
</template>
