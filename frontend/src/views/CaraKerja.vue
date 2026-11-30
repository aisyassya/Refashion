<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <article class="wadah halaman">
    <h1>Cara Kerja</h1>
    <p class="pengantar">Pilih sesuai kebutuhanmu.</p>

    <h2>Menjual pakaian rusak</h2>
    <ol class="langkah">
      <li>Buat akun lalu masuk.</li>
      <li>Unggah foto, jenis kerusakan, ukuran, dan harga.</li>
      <li>Penjahit melihat detailnya dan membeli sebagai bahan upcycling.</li>
    </ol>

    <h2>Membeli produk upcycling</h2>
    <ol class="langkah">
      <li>Pilih produk di marketplace.</li>
      <li>Masukkan ke keranjang, lalu checkout dan bayar.</li>
      <li>Pantau status pesanan sampai barang diterima.</li>
    </ol>

    <h2>Memesan jasa jahit</h2>
    <ol class="langkah">
      <li>Pilih penjahit dan layanan reparasi atau custom.</li>
      <li>Isi formulir pemesanan.</li>
      <li>Penjahit menerima pesanan dan memberi estimasi harga.</li>
      <li>Ikuti status pengerjaannya.</li>
    </ol>

    <RouterLink to="/daftar" class="tombol tombol-biru">Buat Akun</RouterLink>
  </article>
</template>
