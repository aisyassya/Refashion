<script setup>
import { onMounted, ref } from 'vue';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';

const { pengguna } = useAuth();

const layananList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const cari = ref('');
const kategori = ref('');

const KATEGORI_OPSI = [
  { value: '', label: 'Semua Kategori' },
  { value: 'perbaikan', label: 'Perbaikan' },
  { value: 'permintaan_kustom', label: 'Permintaan Kustom' },
  { value: 'permintaan_upcycling', label: 'Permintaan Upcycling' },
  { value: 'lainnya', label: 'Lainnya' },
];

async function muatLayanan() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const params = new URLSearchParams();
    if (cari.value.trim()) params.set('cari', cari.value.trim());
    if (kategori.value) params.set('kategori', kategori.value);
    const qs = params.toString();
    const url = qs ? `/layanan-jahit?${qs}` : '/layanan-jahit';
    const data = await api(url);
    layananList.value = Array.isArray(data.layanan) ? data.layanan : [];
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat daftar layanan jahit';
  } finally {
    loading.value = false;
  }
}

function resetFilter() {
  cari.value = '';
  kategori.value = '';
  muatLayanan();
}

onMounted(muatLayanan);
</script>

<template>
  <section class="layanan-page">
    <header class="page-header">
      <div>
        <h1>Daftar Layanan Jahit</h1>
        <p>Jasa perbaikan, permintaan kustom, dan layanan upcycling langsung dari penjahit mitra.</p>
      </div>
      <router-link v-if="pengguna?.peran === 'penjahit'" to="/layanan-jahit/kelola" class="btn-primary">
        Kelola layanan saya
      </router-link>
    </header>

    <form class="filter-bar" @submit.prevent="muatLayanan">
      <input
        v-model="cari"
        type="text"
        placeholder="Cari nama layanan, deskripsi, atau nama penjahit..."
        class="search-input"
      />
      <select v-model="kategori" class="category-select" @change="muatLayanan">
        <option v-for="opt in KATEGORI_OPSI" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
      <button type="submit" class="btn-primary">Cari</button>
      <button v-if="cari || kategori" type="button" class="btn-secondary" @click="resetFilter">
        Reset
      </button>
    </form>

    <div v-if="loading" class="state-box">Memuat layanan jahit...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
      <button type="button" class="btn-secondary" @click="muatLayanan">Coba Lagi</button>
    </div>

    <div v-else-if="layananList.length === 0" class="state-box">
      <p>Belum ada layanan jahit yang sesuai dengan filter saat ini.</p>
    </div>

    <div v-else class="layanan-grid">
      <article v-for="item in layananList" :key="item.id" class="layanan-card">
        <div class="top-meta">
          <span class="kategori-tag">{{ item.kategori }}</span>
          <span class="estimasi">Est. {{ item.estimasi_hari }} hari</span>
        </div>

        <h3>{{ item.nama_layanan }}</h3>
        <p class="penjahit">Penjahit: {{ item.nama_penjahit }}</p>
        <p class="deskripsi">{{ item.deskripsi }}</p>
        <p class="harga">Mulai {{ rupiah(item.harga_mulai) }}</p>

        <router-link :to="`/layanan-jahit/${item.id}`" class="btn-primary full">
          Lihat Detail Layanan
        </router-link>
      </article>
    </div>
  </section>
</template>

<style scoped>
.layanan-page {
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

.category-select {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
}

.layanan-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 900px) {
  .layanan-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .layanan-grid {
    grid-template-columns: 1fr;
  }
}

.layanan-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
}

.kategori-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}

.estimasi {
  color: #64748b;
}

.layanan-card h3 {
  margin: 0;
  font-size: 1.05rem;
}

.penjahit {
  margin: 0;
  font-size: 0.85rem;
  color: #64748b;
}

.deskripsi {
  margin: 0;
  font-size: 0.9rem;
  color: #334155;
}

.harga {
  margin: auto 0 6px;
  font-weight: 700;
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