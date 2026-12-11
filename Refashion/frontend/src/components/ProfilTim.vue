<script setup>
import { ref } from 'vue';

// Foto: taruh file di frontend/public/tim/ dengan nama sesuai kolom "foto".
const anggota = [
  { nama: 'Aisyah Ramadani', nim: '23367002', foto: '/tim/aisyah.jpg',
    kontribusi: ['Beranda, navbar, footer, tentang kami, cara kerja', 'Login, register, profil, dan hak akses', 'Dashboard, notifikasi, marketplace pakaian rusak', 'Integrasi dan pengembangan lanjutan'] },
  { nama: 'Hanifa Nurul Khaira', nim: '23367027', foto: '/tim/hanifa.jpg',
    kontribusi: ['Unggah pakaian rusak untuk dijual', 'Keranjang, checkout, dan pesanan pakaian rusak', 'Marketplace dan detail produk upcycling', 'Tambah, ubah, hapus produk upcycling'] },
  { nama: 'Reza Febriani', nim: '23367046', foto: '/tim/reza.jpg',
    kontribusi: ['Stok, keranjang, checkout produk upcycling', 'Pesanan, pengiriman, dan riwayat penjualan', 'Daftar penjahit, layanan, dan portofolio', 'Form pemesanan jasa jahit'] },
  { nama: 'Dhiaq Ulhaq Zikri', nim: '23367014', foto: '/tim/zikri.jpg',
    kontribusi: ['Pesanan masuk dan dashboard pengerjaan', 'Terima atau tolak pesanan jasa', 'Status pengerjaan dan estimasi harga', 'Pengujian dan deployment website'] },
];

const gagal = ref({});
const inisial = (nama) => nama.split(' ').slice(0, 2).map((k) => k[0]).join('');
</script>

<template>
  <section id="tim" class="tim" aria-labelledby="judul-tim">
    <div class="wadah">
      <h2 id="judul-tim">Tim di balik ReFashion</h2>
      <p class="tim-pengantar">Empat mahasiswa yang membagi tugas dari beranda sampai deployment.</p>
      <ul class="tim-daftar">
        <li v-for="a in anggota" :key="a.nim" class="tim-kartu">
          <div class="tim-foto">
            <img v-if="!gagal[a.nim]" :src="a.foto" :alt="`Foto ${a.nama}`" width="160" height="160" loading="lazy" @error="gagal[a.nim] = true" />
            <span v-else class="tim-inisial" aria-hidden="true">{{ inisial(a.nama) }}</span>
          </div>
          <h3>{{ a.nama }}</h3>
          <p class="tim-nim">NIM {{ a.nim }}</p>
          <ul class="tim-kontribusi">
            <li v-for="k in a.kontribusi" :key="k">{{ k }}</li>
          </ul>
        </li>
      </ul>
    </div>
  </section>
</template>
