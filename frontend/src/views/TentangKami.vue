<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <article class="wadah halaman">
    <h1>Tentang ReFashion</h1>
    <p class="pengantar">
      ReFashion adalah platform berbasis website yang menghubungkan pemilik pakaian, penjahit,
      dan konsumen dalam satu ekosistem circular fashion.
    </p>

    <h2>Yang kami lakukan</h2>
    <p>
      Pakaian yang sudah tidak terpakai dimanfaatkan kembali menjadi produk baru yang bernilai
      ekonomi. Layanannya meliputi jual beli pakaian bekas, penjualan pakaian rusak sebagai bahan
      baku upcycling, reparasi, penjualan produk hasil desain ulang, dan pakaian custom.
    </p>

    <h2>Untuk siapa</h2>
    <dl class="peran">
      <div><dt>Pemilik pakaian</dt><dd>Menyalurkan pakaian yang tidak lagi dipakai.</dd></div>
      <div><dt>Penjahit dan pelaku usaha</dt><dd>Mendapat bahan baku dan pasar yang lebih luas.</dd></div>
      <div><dt>Konsumen</dt><dd>Membeli produk desain ulang, memperbaiki, atau memesan pakaian.</dd></div>
    </dl>

    <RouterLink to="/daftar" class="tombol tombol-biru">Buat Akun</RouterLink>
  </article>
</template>
