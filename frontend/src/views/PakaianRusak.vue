<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import KartuPakaian from '../components/KartuPakaian.vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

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
  <section class="spanduk">
    <div class="wadah spanduk-isi">
      <div>
        <h1>{{ milikSaya ? 'Pakaian Saya' : 'Pakaian Rusak' }}</h1>
        <p class="pengantar">
          {{ milikSaya ? 'Kelola pakaian yang kamu jual.' : 'Sobek, bernoda, atau kancingnya hilang. Temukan bahan untuk karya berikutnya.' }}
        </p>

        <form v-if="!milikSaya" class="cari" role="search" @submit.prevent="jalankanCari">
          <input v-model="cari" type="search" aria-label="Cari nama atau kerusakan" placeholder="Cari nama atau kerusakan" maxlength="100" />
          <button type="submit" class="tombol tombol-biru">Cari</button>
        </form>

        <div class="aksi">
          <RouterLink v-if="pengguna?.peran === 'pembeli'" to="/pakaian-rusak/tambah" class="tombol tombol-kuning">Tambah Pakaian</RouterLink>
          <RouterLink v-if="pengguna?.peran === 'pembeli' && !milikSaya" to="/pakaian-rusak/saya" class="tombol tombol-garis">Pakaian Saya</RouterLink>
          <RouterLink v-if="milikSaya" to="/pakaian-rusak" class="tombol tombol-garis">Lihat Marketplace</RouterLink>
        </div>
      </div>
      <img src="/img/pakaian-rusak.svg" alt="" class="spanduk-gambar" width="320" height="220" />
    </div>
  </section>

  <section class="wadah bagian">
    <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>
    <p v-else-if="memuat">Memuat pakaian...</p>

    <div v-else-if="!daftar.length" class="kosong">
      <img src="/img/pakaian-rusak.svg" alt="" width="320" height="220" />
      <h2>{{ milikSaya ? 'Kamu belum menambahkan pakaian' : 'Belum ada pakaian yang cocok' }}</h2>
      <p>{{ milikSaya ? 'Mulai dari satu pakaian yang tidak lagi kamu pakai.' : 'Coba kata kunci lain, atau kosongkan pencarian.' }}</p>
    </div>

    <template v-else>
      <h2>{{ daftar.length }} pakaian</h2>
      <ul class="katalog">
        <li v-for="item in daftar" :key="item.id">
          <KartuPakaian :item="item" :tampilkan-status="milikSaya" />
        </li>
      </ul>
    </template>
  </section>
</template>
