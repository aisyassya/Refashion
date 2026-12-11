<script setup>
// Penunjuk langkah belanja: Keranjang → Checkout → Pesanan
defineProps({ aktif: { type: Number, default: 0 } });
const langkah = ['Keranjang', 'Checkout', 'Pesanan'];
</script>

<template>
  <ol class="langkah" aria-label="Langkah belanja">
    <li
      v-for="(nama, i) in langkah"
      :key="nama"
      :class="{ selesai: i < aktif, aktif: i === aktif }"
      :aria-current="i === aktif ? 'step' : undefined"
    >
      {{ nama }}
    </li>
  </ol>
</template>
