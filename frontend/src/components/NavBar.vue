<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const terbuka = ref(false);

// Menu HP tertutup otomatis saat pindah halaman
watch(() => route.fullPath, () => { terbuka.value = false; });
</script>

<template>
  <header class="navbar">
    <div class="wadah navbar-isi">
      <RouterLink to="/" class="logo">ReFashion</RouterLink>

      <button
        type="button"
        class="tombol-menu"
        aria-controls="menu-utama"
        :aria-expanded="terbuka"
        @click="terbuka = !terbuka"
      >
        {{ terbuka ? 'Tutup' : 'Menu' }}
      </button>

      <nav id="menu-utama" class="menu" :class="{ 'menu-terbuka': terbuka }" aria-label="Menu utama">
        <RouterLink to="/pakaian-rusak">Pakaian Rusak</RouterLink>
        <RouterLink to="/produk">Produk Upcycling</RouterLink>
        <RouterLink to="/jasa-jahit">Jasa Jahit</RouterLink>
        <RouterLink to="/cara-kerja">Cara Kerja</RouterLink>
        <RouterLink to="/tentang">Tentang Kami</RouterLink>
        <span class="menu-akun">
          <RouterLink to="/masuk">Masuk</RouterLink>
          <RouterLink to="/daftar" class="tombol tombol-kuning">Daftar</RouterLink>
        </span>
      </nav>
    </div>
  </header>
</template>
