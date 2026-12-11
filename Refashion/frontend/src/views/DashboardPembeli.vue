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
  { judul: 'Pakaian saya', tautan: [
    { ke: '/pakaian-rusak/tambah', teks: 'Tambah pakaian', utama: true },
    { ke: '/pakaian-rusak/saya', teks: 'Pakaian saya' },
    { ke: '/pesanan-pakaian', teks: 'Pesanan pakaian rusak' },
  ] },
  { judul: 'Belanja upcycling', tautan: [
    { ke: '/produk', teks: 'Lihat produk upcycling' },
    { ke: '/produk-upcycling/transaksi', teks: 'Keranjang dan pesanan', utama: true },
  ] },
  { judul: 'Jasa jahit', tautan: [
    { ke: '/jasa-jahit', teks: 'Cari jasa jahit' },
    { ke: '/pesanan-jasa', teks: 'Riwayat pesanan jasa', utama: true },
  ] },
];

onMounted(async () => {
  try {
    data.value = await api('/dashboard/pembeli');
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
        <p>Pantau pakaian yang kamu jual dan pesanan yang kamu buat.</p>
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
      <li><strong>{{ data.pakaian.tersedia }}</strong>Pakaian tersedia</li>
      <li><strong>{{ data.pakaian.dipesan }}</strong>Pakaian dipesan</li>
      <li><strong>{{ data.pakaian.terjual }}</strong>Pakaian terjual</li>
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
