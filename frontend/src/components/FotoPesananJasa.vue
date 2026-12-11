<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ambilGambarBlob } from '../lib/api';

const props = defineProps({ pesananId: { type: Number, required: true } });
const alamat = ref('');
const gagal = ref(false);

onMounted(async () => {
  try {
    alamat.value = await ambilGambarBlob(`/pesanan-jasa/${props.pesananId}/foto`);
  } catch {
    gagal.value = true;
  }
});
onBeforeUnmount(() => alamat.value && URL.revokeObjectURL(alamat.value));
</script>

<template>
  <a v-if="alamat" :href="alamat" target="_blank" rel="noopener" class="jasa-foto" title="Buka foto ukuran penuh">
    <img :src="alamat" alt="Foto barang yang akan dijahit" />
  </a>
  <div v-else class="jasa-foto jasa-foto-kosong">{{ gagal ? 'Foto tidak tersedia' : 'Memuat foto...' }}</div>
</template>
