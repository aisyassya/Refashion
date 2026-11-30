<script setup>
import { RouterView } from 'vue-router';
import NavBar from './components/NavBar.vue';
import FooterSitus from './components/FooterSitus.vue';
</script>

<template>
  <NavBar />
  <main>
    <RouterView />
  </main>
  <FooterSitus />
</template>
