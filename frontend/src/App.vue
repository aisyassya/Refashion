<script setup>
import { RouterView } from 'vue-router';
import NavBar from './components/NavBar.vue';
import FooterSitus from './components/FooterSitus.vue';
</script>

<template>
  <NavBar />
  <main>
    <!-- key: halaman dimuat ulang saat alamatnya berganti -->
    <RouterView :key="$route.path" />
  </main>
  <FooterSitus />
</template>
