<script setup>
import { onMounted, ref } from 'vue';
import { api } from '../lib/api';

const penjahitList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const cari = ref('');

async function muatPenjahit() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const params = new URLSearchParams();
    if (cari.value.trim()) params.set('cari', cari.value.trim());
    const qs = params.toString();
    const url = qs ? `/penjahit?${qs}` : '/penjahit';
    const data = await api(url);
    penjahitList.value = Array.isArray(data.penjahit) ? data.penjahit : [];
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat daftar penjahit';
  } finally {
    loading.value = false;
  }
}

function resetCari() {
  cari.value = '';
  muatPenjahit();
}

onMounted(muatPenjahit);
</script>

<template>
  <section class="penjahit-page">
    <header class="page-header">
      <div>
        <h1>Daftar Penjahit</h1>
        <p>Kenali penjahit mitra Refashion beserta koleksi produk upcycling yang tersedia.</p>
      </div>
    </header>

    <form class="filter-bar" @submit.prevent="muatPenjahit">
      <input
        v-model="cari"
        type="text"
        placeholder="Cari nama penjahit atau lokasi/alamat..."
        class="search-input"
      />
      <button type="submit" class="btn-primary">Cari</button>
      <button v-if="cari" type="button" class="btn-secondary" @click="resetCari">
        Reset
      </button>
    </form>

    <div v-if="loading" class="state-box">Memuat daftar penjahit...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
      <button type="button" class="btn-secondary" @click="muatPenjahit">Coba Lagi</button>
    </div>

    <div v-else-if="penjahitList.length === 0" class="state-box">
      <p>Tidak ada penjahit yang ditemukan.</p>
    </div>

    <div v-else class="penjahit-grid">
      <article v-for="item in penjahitList" :key="item.id" class="penjahit-card">
        <h3>{{ item.nama }}</h3>
        <p class="meta">Lokasi: {{ item.alamat || 'Belum dicantumkan' }}</p>
        <p class="meta">Kontak: {{ item.no_hp || 'Belum dicantumkan' }}</p>
        <p class="stats">
          Produk tersedia: <strong>{{ item.jumlah_produk_tersedia }}</strong> /
          Total produk: <strong>{{ item.total_produk_upcycling }}</strong>
        </p>
        <router-link :to="`/penjahit/${item.id}`" class="btn-primary full">
          Lihat Detail Penjahit
        </router-link>
      </article>
    </div>
  </section>
</template>

<style scoped>
.penjahit-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 16px;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-header p {
  margin: 0 0 20px;
  color: #64748b;
}

.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 220px;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

.penjahit-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 900px) {
  .penjahit-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .penjahit-grid {
    grid-template-columns: 1fr;
  }
}

.penjahit-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.penjahit-card h3 {
  margin: 0 0 4px;
}

.meta,
.stats {
  margin: 0;
  font-size: 0.9rem;
  color: #475569;
}

.stats {
  margin-top: 4px;
  margin-bottom: 12px;
}

.state-box {
  padding: 28px 16px;
  text-align: center;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.state-box.error {
  border-color: #fecaca;
  color: #b91c1c;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 14px;
  border-radius: 8px;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
  font-size: 0.9rem;
}

.btn-primary {
  background: #0f172a;
  color: #fff;
  margin-top: auto;
}

.btn-secondary {
  background: #fff;
  color: #0f172a;
  border-color: #cbd5e1;
}

.full {
  width: 100%;
}
</style>
