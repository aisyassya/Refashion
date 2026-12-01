<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const { pengguna } = useAuth();

const daftarAlur = [
  {
    id: 'jual',
    nama: 'Jual pakaian rusak',
    gambar: '/img/pakaian-rusak.svg',
    ringkasan: 'Salurkan pakaian yang tidak lagi kamu pakai.',
    tombol: { teks: 'Lihat Pakaian Rusak', ke: '/pakaian-rusak' },
    langkah: [
      { judul: 'Buat akun', isi: 'Daftar sebagai pembeli atau pemilik pakaian, lalu masuk.' },
      { judul: 'Unggah pakaian', isi: 'Tambahkan foto, jenis kerusakan, ukuran, dan harga.' },
      { judul: 'Dibeli penjahit', isi: 'Penjahit melihat detailnya dan membelinya sebagai bahan upcycling.' },
    ],
  },
  {
    id: 'beli',
    nama: 'Beli produk upcycling',
    gambar: '/img/produk.svg',
    ringkasan: 'Miliki karya baru dari pakaian lama.',
    tombol: { teks: 'Lihat Produk Upcycling', ke: '/produk' },
    langkah: [
      { judul: 'Pilih produk', isi: 'Temukan produk hasil desain ulang di marketplace.' },
      { judul: 'Checkout dan bayar', isi: 'Masukkan ke keranjang, lalu selesaikan pembayaran.' },
      { judul: 'Pantau pesanan', isi: 'Ikuti statusnya sampai barang diterima.' },
    ],
  },
  {
    id: 'jahit',
    nama: 'Pesan jasa jahit',
    gambar: '/img/jahit.svg',
    ringkasan: 'Perbaiki pakaian atau pesan sesuai keinginanmu.',
    tombol: { teks: 'Lihat Jasa Jahit', ke: '/jasa-jahit' },
    langkah: [
      { judul: 'Pilih penjahit', isi: 'Tentukan penjahit dan layanan reparasi atau custom.' },
      { judul: 'Isi formulir', isi: 'Jelaskan pakaian dan hasil yang kamu inginkan.' },
      { judul: 'Terima estimasi', isi: 'Penjahit menerima pesanan dan memberi perkiraan harga.' },
      { judul: 'Ikuti pengerjaan', isi: 'Pantau status sampai pakaianmu selesai.' },
    ],
  },
];

const dipilih = ref('jual');
const alur = computed(() => daftarAlur.find((a) => a.id === dipilih.value));
</script>

<template>
  <section class="kepala kepala-denim">
    <div class="wadah">
      <h1>Cara Kerja</h1>
      <p class="pengantar">Tiga cara memberi pakaian putaran baru. Pilih yang kamu butuhkan.</p>
    </div>
  </section>

  <section class="wadah bagian">
    <div class="pemilih" role="group" aria-label="Pilih alur">
      <button
        v-for="a in daftarAlur"
        :key="a.id"
        type="button"
        :class="['pemilih-kartu', 'warna-' + a.id]"
        :aria-pressed="dipilih === a.id"
        @click="dipilih = a.id"
      >
        <img :src="a.gambar" alt="" width="320" height="220" />
        <span>{{ a.nama }}</span>
      </button>
    </div>

    <div :key="alur.id" :class="['alur', 'warna-' + alur.id]">
      <div class="alur-sampul">
        <h2>{{ alur.nama }}</h2>
        <p>{{ alur.ringkasan }}</p>
        <img :src="alur.gambar" alt="" width="320" height="220" />
        <RouterLink :to="alur.tombol.ke" class="tombol tombol-biru">{{ alur.tombol.teks }}</RouterLink>
      </div>
      <ol class="jejak">
        <li v-for="l in alur.langkah" :key="l.judul">
          <h3>{{ l.judul }}</h3>
          <p>{{ l.isi }}</p>
        </li>
      </ol>
    </div>
  </section>

  <section class="pita">
    <div class="wadah tanya">
      <h2>Sering ditanyakan</h2>
      <details>
        <summary>Akun apa yang bisa menambah pakaian rusak?</summary>
        <p>Akun pembeli atau pemilik pakaian. Pilih jenis akun itu saat mendaftar.</p>
      </details>
      <details>
        <summary>Apakah foto wajib diunggah?</summary>
        <p>Ya. Satu foto wajib saat menambah pakaian, dan bisa diganti lewat Edit Pakaian.</p>
      </details>
      <details>
        <summary>Bisakah data pakaian diubah atau dihapus?</summary>
        <p>Bisa oleh pemiliknya, selama pakaian masih berstatus tersedia.</p>
      </details>
    </div>
  </section>

  <section v-if="!pengguna" class="wadah ajakan">
    <div>
      <h2>Siap mencoba?</h2>
      <p>Buat akun sebagai pembeli atau penjahit.</p>
    </div>
    <RouterLink to="/daftar" class="tombol tombol-kuning">Buat Akun</RouterLink>
  </section>
</template>
