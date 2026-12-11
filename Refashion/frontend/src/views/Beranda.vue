<script setup>
import ProfilTim from '../components/ProfilTim.vue';
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import KartuPakaian from '../components/KartuPakaian.vue';
import LogoMerek from '../components/LogoMerek.vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';

const { pengguna } = useAuth();
const terbaru = ref([]);

onMounted(async () => {
  try {
    terbaru.value = (await api('/pakaian-rusak')).pakaian.slice(0, 4);
  } catch {
  }
});
</script>

<template>
  <section class="hero-latar">
    <div class="wadah hero">
      <div>
        <LogoMerek :ukuran="64" class="logo-hero" />
        <h1>Pakaian lama masih punya cerita berikutnya.</h1>
        <p class="pengantar">
          Jual pakaian yang rusak, temukan produk hasil desain ulang, atau minta penjahit
          memperbaiki dan membuatkan pakaian untukmu.
        </p>
        <div class="aksi">
          <RouterLink to="/pakaian-rusak" class="tombol tombol-kuning">Jelajahi Pakaian Rusak</RouterLink>
          <RouterLink to="/cara-kerja" class="tombol tombol-terang">Lihat Cara Kerja</RouterLink>
        </div>
      </div>
      <img src="/img/hero.svg" alt="Rak berisi jaket bertambal, gaun perca, dan sweter hasil desain ulang" class="hero-gambar" width="600" height="500" />
    </div>
  </section>

  <section class="wadah bagian">
    <h2>Mau mulai dari mana?</h2>
    <div class="layanan">
      <RouterLink to="/pakaian-rusak" class="layanan-kartu">
        <img src="/img/pakaian-rusak.svg" alt="" width="320" height="220" />
        <h3>Pakaian Rusak</h3>
        <p>Bahan baku upcycling dari lemari yang tidak terpakai.</p>
      </RouterLink>
      <RouterLink to="/produk" class="layanan-kartu">
        <img src="/img/produk.svg" alt="" width="320" height="220" />
        <h3>Produk Upcycling</h3>
        <p>Karya baru dari penjahit dan pelaku usaha fashion.</p>
      </RouterLink>
      <RouterLink to="/jasa-jahit" class="layanan-kartu">
        <img src="/img/jahit.svg" alt="" width="320" height="220" />
        <h3>Jasa Jahit</h3>
        <p>Reparasi pakaian dan pesanan custom.</p>
      </RouterLink>
    </div>
  </section>

  <section v-if="terbaru.length" class="wadah bagian bagian-terbaru">
    <h2>Baru di Pakaian Rusak</h2>
    <ul class="katalog">
      <li v-for="item in terbaru" :key="item.id"><KartuPakaian :item="item" /></li>
    </ul>
    <RouterLink to="/pakaian-rusak" class="tombol tombol-garis">Lihat Semua Pakaian</RouterLink>
  </section>

  <section class="pita">
    <div class="wadah">
      <h2>Satu pakaian, putaran baru</h2>
      <ol class="putaran">
        <li><h3>Pemilik menjual</h3><p>Pakaian rusak diunggah beserta kondisinya.</p></li>
        <li><h3>Penjahit mengolah</h3><p>Bahan dipotong, ditambal, dan didesain ulang.</p></li>
        <li><h3>Konsumen memakai</h3><p>Produk baru kembali digunakan, bukan dibuang.</p></li>
      </ol>
    </div>
  </section>

  <section v-if="pengguna?.peran !== 'penjahit'" class="wadah ajakan">
    <div>
      <h2>Punya baju sobek di lemari?</h2>
      <p>Unggah fotonya supaya bisa diolah penjahit.</p>
    </div>
    <RouterLink to="/pakaian-rusak/tambah" class="tombol tombol-kuning">Tambah Pakaian</RouterLink>
  </section>

  <ProfilTim />
</template>
