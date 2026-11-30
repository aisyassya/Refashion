<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="wadah hero">
    <div>
      <h1>Pakaian lama masih punya cerita berikutnya.</h1>
      <p class="pengantar">
        Jual pakaian yang rusak, temukan produk hasil desain ulang, atau minta penjahit
        memperbaiki dan membuatkan pakaian untukmu.
      </p>
      <div class="aksi">
        <RouterLink to="/daftar" class="tombol tombol-biru">Buat Akun</RouterLink>
        <RouterLink to="/cara-kerja" class="tombol tombol-garis">Lihat Cara Kerja</RouterLink>
      </div>
    </div>

    <div class="perca">
      <RouterLink to="/pakaian-rusak" class="kain kain-denim">
        <h2>Pakaian Rusak</h2>
        <p>Bahan baku upcycling dari lemari yang tidak terpakai.</p>
      </RouterLink>
      <RouterLink to="/produk" class="kain kain-kuning">
        <h2>Produk Upcycling</h2>
        <p>Karya baru dari penjahit dan pelaku usaha fashion.</p>
      </RouterLink>
      <RouterLink to="/jasa-jahit" class="kain kain-merah">
        <h2>Jasa Jahit</h2>
        <p>Reparasi pakaian dan pesanan custom.</p>
      </RouterLink>
    </div>
  </section>

  <section class="pita">
    <div class="wadah">
      <h2>Satu pakaian, putaran baru</h2>
      <ol class="putaran">
        <li><h3>Pemilik menjual</h3><p>Pakaian rusak diunggah beserta kondisinya.</p></li>
        <li><h3>Penjahit mengolah</h3><p>Bahan dipotong, ditambal, dan didesain ulang.</p></li>
        <li><h3>Konsumen memakai</h3><p>Produk baru kembali digunakan, bukan dibuang.</p></li>
      </ol>
    </div>
  </section>
</template>
