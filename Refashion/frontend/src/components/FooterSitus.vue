<script setup>
import { RouterLink } from 'vue-router';
import LogoMerek from './LogoMerek.vue';

const tahun = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="wadah footer-isi">
      <div>
        <LogoMerek />
        <p>Marketplace fashion berkelanjutan yang menghubungkan pemilik pakaian, penjahit, dan konsumen.</p>
      </div>
      <nav aria-label="Layanan">
        <h2>Layanan</h2>
        <RouterLink to="/pakaian-rusak">Pakaian Rusak</RouterLink>
        <RouterLink to="/produk">Produk Upcycling</RouterLink>
        <RouterLink to="/jasa-jahit">Jasa Jahit</RouterLink>
      </nav>
      <nav aria-label="Informasi">
        <h2>Informasi</h2>
        <RouterLink to="/tentang">Tentang Kami</RouterLink>
        <RouterLink to="/cara-kerja">Cara Kerja</RouterLink>
        <RouterLink :to="{ path: '/', hash: '#tim' }">Tim Kami</RouterLink>
        <RouterLink to="/daftar">Buat Akun</RouterLink>
      </nav>
    </div>
    <p class="wadah hak-cipta">&copy; {{ tahun }} ReFashion Kelompok D</p>
  </footer>
</template>
