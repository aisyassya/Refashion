<script setup>
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="wadah halaman">
    <h1>{{ route.meta.judul }}</h1>
    <p class="pengantar">{{ route.meta.pesan || 'Halaman ini sedang dibuat.' }}</p>
    <RouterLink to="/" class="tombol tombol-biru">Kembali ke Beranda</RouterLink>
  </section>
</template>
