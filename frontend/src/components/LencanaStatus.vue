<script setup>
import { computed } from 'vue';
import { STATUS_BAYAR, STATUS_PESANAN } from '../lib/format';

const props = defineProps({
  status: { type: String, default: '' },
  jenis: { type: String, default: 'pesanan' }, // 'pesanan' | 'bayar'
});

const info = computed(() => {
  const tabel = props.jenis === 'bayar' ? STATUS_BAYAR : STATUS_PESANAN;
  return tabel[props.status] || { label: props.status || '-', kelas: 'st-proses' };
});
</script>

<template>
  <span class="lencana-status" :class="info.kelas">{{ info.label }}</span>
</template>
