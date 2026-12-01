<script setup>
import { RouterLink } from 'vue-router';
import { LABEL_STATUS, rupiah } from '../lib/format';

defineProps({
  item: { type: Object, required: true },
  tampilkanStatus: { type: Boolean, default: false },
});
</script>

<template>
  <RouterLink :to="`/pakaian-rusak/${item.id}`" class="kartu">
    <div class="kartu-foto">
      <img :src="item.foto_url || '/img/pakaian-rusak.svg'" :alt="item.nama" loading="lazy" />
      <span v-if="item.ukuran" class="label-ukuran">Ukuran {{ item.ukuran }}</span>
      <span v-if="tampilkanStatus" class="label-status">{{ LABEL_STATUS[item.status] }}</span>
    </div>
    <div class="kartu-isi">
      <strong class="tag-harga">{{ rupiah(item.harga) }}</strong>
      <h3>{{ item.nama }}</h3>
      <p>{{ item.kerusakan }}</p>
      <small>Dijual oleh {{ item.pemilik_nama }}</small>
    </div>
  </RouterLink>
</template>
