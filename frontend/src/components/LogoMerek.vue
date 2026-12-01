<script setup>
defineProps({ ukuran: { type: Number, default: 40 } });
</script>

<template>
  <span class="logo">
    <img src="/logo.svg" alt="" :width="ukuran" :height="ukuran" />
    <span>Re<span class="logo-ujung">Fashion</span></span>
  </span>
</template>
