<script setup>
import { rupiah } from '../lib/format';
import BlokRingkasan from './BlokRingkasan.vue';

defineProps({ keuangan: { type: Object, required: true } });
</script>

<template>
  <div class="dash-keuangan">
    <div class="dash-selisih" :class="{ 'dash-minus': keuangan.selisih < 0 }">
      <span>Selisih penjualan dan pembelian (pesanan selesai)</span>
      <strong>{{ keuangan.selisih < 0 ? '-' : '' }}{{ rupiah(Math.abs(keuangan.selisih)) }}</strong>
    </div>
    <BlokRingkasan judul="Ringkasan penjualan" istilah="Penjualan" tema="jual" :data="keuangan.penjualan"
                   kosong="Belum ada penjualan. Ringkasannya muncul setelah ada pesanan pertama." />
    <BlokRingkasan judul="Ringkasan pembelian" istilah="Pembelian" tema="beli" :data="keuangan.pembelian"
                   kosong="Belum ada pembelian. Ringkasannya muncul setelah kamu memesan sesuatu." />
  </div>
</template>
