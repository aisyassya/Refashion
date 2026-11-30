<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { LABEL_STATUS, rupiah } from '../lib/format';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

// Komponen ini dipakai untuk marketplace dan halaman "Pakaian Saya"
const milikSaya = Boolean(route.meta.milikSaya);
const cari = ref('');
const daftar = ref([]);
const memuat = ref(true);
const pesan = ref('');

watch(
  () => route.query.cari,
  async (nilai) => {
    cari.value = nilai ?? '';
    memuat.value = true;
    pesan.value = '';
    try {
      const url = milikSaya
        ? '/pakaian-rusak/saya'
        : `/pakaian-rusak?cari=${encodeURIComponent(cari.value)}`;
      daftar.value = (await api(url)).pakaian;
    } catch (error) {
      pesan.value = error.message;
    } finally {
      memuat.value = false;
    }
  },
  { immediate: true },
);

function jalankanCari() {
  router.push({ query: cari.value ? { cari: cari.value } : {} });
}
</script>

<template>
  <section class="wadah halaman">
    <h1>{{ milikSaya ? 'Pakaian Saya' : 'Pakaian Rusak' }}</h1>

    <div class="aksi">
      <RouterLink v-if="pengguna?.peran === 'pembeli'" to="/pakaian-rusak/tambah" class="tombol tombol-biru">Tambah Pakaian</RouterLink>
      <RouterLink v-if="pengguna?.peran === 'pembeli' && !milikSaya" to="/pakaian-rusak/saya" class="tombol tombol-garis">Pakaian Saya</RouterLink>
      <RouterLink v-if="milikSaya" to="/pakaian-rusak" class="tombol tombol-garis">Lihat Marketplace</RouterLink>
    </div>

    <form v-if="!milikSaya" class="cari" role="search" @submit.prevent="jalankanCari">
      <input v-model="cari" type="search" aria-label="Cari nama atau kerusakan" placeholder="Cari nama atau kerusakan" maxlength="100" />
      <button type="submit" class="tombol tombol-biru">Cari</button>
    </form>

    <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>
    <p v-else-if="memuat">Memuat pakaian...</p>
    <p v-else-if="!daftar.length">
      {{ milikSaya ? 'Kamu belum menambahkan pakaian.' : 'Belum ada pakaian yang cocok.' }}
    </p>

    <ul v-else class="katalog">
      <li v-for="item in daftar" :key="item.id">
        <RouterLink :to="`/pakaian-rusak/${item.id}`" class="kartu">
          <img v-if="item.foto_url" :src="item.foto_url" :alt="item.nama" loading="lazy" />
          <div class="kartu-isi">
            <h2>{{ item.nama }}</h2>
            <strong>{{ rupiah(item.harga) }}</strong>
            <p>{{ item.kerusakan }}</p>
            <p v-if="milikSaya">Status: {{ LABEL_STATUS[item.status] }}</p>
          </div>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
