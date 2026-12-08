
<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';

const { pengguna } = useAuth();
const data = ref(null);
const pesan = ref('');

onMounted(async () => {
  try {
    data.value = await api('/dashboard/penjahit');
  } catch (error) {
    pesan.value = error.message;
  }
});
</script>

<template>
  <section class="wadah halaman">
    <h1>Halo, {{ pengguna?.nama }}</h1>

    <p v-if="pengguna && (!pengguna.no_hp || !pengguna.alamat)">
      Nomor HP atau alamatmu belum diisi.
      <RouterLink to="/profil/edit">Lengkapi profil</RouterLink>
    </p>

    <p v-if="pesan" class="pesan-galat" role="alert">
      {{ pesan }}
    </p>

    <p v-else-if="!data">Memuat ringkasan...</p>

    <ul v-else class="ringkasan">
      <li>
        <strong>{{ data.pakaianTersedia }}</strong>
        Pakaian rusak tersedia
      </li>
      <li>
        <strong>{{ data.notifikasiBaru }}</strong>
        Notifikasi belum dibaca
      </li>
    </ul>

    <div class="aksi">
      <RouterLink to="/pesanan-jasa" class="tombol tombol-biru">
        Kelola Pesanan Jasa Jahit
      </RouterLink>

      <RouterLink to="/pakaian-rusak" class="tombol tombol-biru">
        Cari Bahan Upcycling
      </RouterLink>

      <RouterLink to="/produk" class="tombol tombol-garis">
        Lihat Produk Upcycling
      </RouterLink>
    </div>
  </section>
</template>
