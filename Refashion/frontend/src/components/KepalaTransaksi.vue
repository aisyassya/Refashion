<script setup>
import LangkahTransaksi from './LangkahTransaksi.vue';

defineProps({
  judul: { type: String, required: true },
  deskripsi: { type: String, default: '' },
  // null = tanpa penunjuk langkah
  langkah: { type: Number, default: null },
});
</script>

<template>
  <header class="trx-kepala">
    <div class="wadah trx-kepala-isi">
      <div>
        <h1>{{ judul }}</h1>
        <p v-if="deskripsi">{{ deskripsi }}</p>
        <slot />
      </div>
      <LangkahTransaksi v-if="langkah !== null" :aktif="langkah" />
    </div>
  </header>
</template>
