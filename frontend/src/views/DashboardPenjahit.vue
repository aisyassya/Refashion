<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import RingkasanKeuangan from '../components/RingkasanKeuangan.vue';

const { pengguna } = useAuth();
const data = ref(null);
const pesan = ref('');

const kelompok = [
  { judul: 'Jasa jahit', tautan: [
    { ke: '/layanan-jahit/kelola', teks: 'Kelola layanan jahit', utama: true },
    { ke: '/portofolio/kelola', teks: 'Kelola portofolio' },
    { ke: '/pesanan-jasa', teks: 'Pesanan jasa jahit', utama: true },
  ] },
  { judul: 'Bahan upcycling', tautan: [
    { ke: '/pakaian-rusak', teks: 'Cari bahan upcycling' },
    { ke: '/keranjang-pakaian', teks: 'Keranjang pakaian rusak' },
    { ke: '/pesanan-pakaian', teks: 'Pesanan pakaian rusak' },
  ] },
  { judul: 'Produk upcycling', tautan: [
    { ke: '/produk-upcycling/transaksi', teks: 'Penjualan dan stok', utama: true },
    { ke: '/produk-upcycling/tambah', teks: 'Unggah produk' },
    { ke: '/produk', teks: 'Lihat produk upcycling' },
  ] },
];

onMounted(async () => {
  try {
    data.value = await api('/dashboard/penjahit');
  } catch (error) {
    pesan.value = error.message;
  }
});
</script>

<template>
  <div>
    <header class="dash-kepala">
      <div class="wadah">
        <h1>Halo, {{ pengguna?.nama }}</h1>
        <p>Pantau penjualan, pesanan masuk, dan bahan yang kamu beli.</p>
        <p v-if="pengguna && (!pengguna.no_hp || !pengguna.alamat)" class="dash-catatan">
          Nomor HP atau alamatmu belum diisi.
          <RouterLink to="/profil/edit">Lengkapi profil</RouterLink>
        </p>
      </div>
    </header>

    <div class="wadah dash-isi">
      <p v-if="pesan" class="trx-galat" role="alert">{{ pesan }}</p>
      <p v-else-if="!data" role="status">Memuat ringkasan...</p>

      <template v-else>
        <RingkasanKeuangan :keuangan="data.keuangan" />

        <ul class="dash-hitung">
      <li><strong>{{ data.pakaianTersedia }}</strong>Pakaian rusak tersedia</li>
      <li><strong>{{ data.notifikasiBaru }}</strong>Notifikasi baru</li>
        </ul>

        <section aria-labelledby="judul-pintasan">
          <h2 id="judul-pintasan" class="trx-judul-seksi">Pintasan</h2>
          <div class="dash-pintasan">
            <div v-for="k in kelompok" :key="k.judul" class="trx-kartu">
              <h3>{{ k.judul }}</h3>
              <RouterLink v-for="t in k.tautan" :key="t.ke" :to="t.ke" class="tombol" :class="t.utama ? 'tombol-biru' : 'tombol-garis'">
                {{ t.teks }}
              </RouterLink>
            </div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>
