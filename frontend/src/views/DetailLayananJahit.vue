<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';

const route = useRoute();

const layanan = ref(null);
const loading = ref(true);
const errorMsg = ref('');

async function muatDetail() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api(`/layanan-jahit/${route.params.id}`);
    layanan.value = data.layanan || null;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat detail layanan jahit';
  } finally {
    loading.value = false;
  }
}

onMounted(muatDetail);
</script>

<template>
  <section class="detail-layanan-page">
    <router-link to="/layanan-jahit" class="back-link">&larr; Kembali ke Daftar Layanan Jahit</router-link>

    <div v-if="loading" class="state-box">Memuat detail layanan jahit...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="layanan" class="detail-card">
      <div class="top-meta">
        <span class="kategori-tag">{{ layanan.kategori }}</span>
        <span class="status-tag">{{ layanan.status }}</span>
      </div>

      <h1>{{ layanan.nama_layanan }}</h1>
      <p class="harga">Harga Mulai: <strong>{{ rupiah(layanan.harga_mulai) }}</strong></p>
      <p class="info"><strong>Estimasi Pengerjaan:</strong> {{ layanan.estimasi_hari }} hari</p>
      <p class="deskripsi">{{ layanan.deskripsi }}</p>

      <div class="penjahit-box">
        <h2>Informasi Penjahit</h2>
        <p><strong>Nama:</strong> {{ layanan.nama_penjahit }}</p>
        <p><strong>Lokasi / Alamat:</strong> {{ layanan.alamat_penjahit || 'Belum dicantumkan' }}</p>
        <p><strong>No. HP:</strong> {{ layanan.no_hp_penjahit || 'Belum dicantumkan' }}</p>
        <router-link :to="`/penjahit/${layanan.penjahit_id}`" class="btn-secondary">
          Lihat Profil &amp; Produk Penjahit
        </router-link>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detail-layanan-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 24px 16px;
}

.back-link {
  display: inline-block;
  margin-bottom: 16px;
  text-decoration: none;
  color: #334155;
}

.detail-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
  background: #fff;
}

.top-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 0.8rem;
}

.kategori-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}

.status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  text-transform: capitalize;
}

.detail-card h1 {
  margin: 0 0 8px;
  font-size: 1.5rem;
}

.harga,
.info {
  margin: 6px 0;
  color: #334155;
}

.deskripsi {
  margin: 14px 0 20px;
  line-height: 1.6;
  color: #1e293b;
}

.penjahit-box {
  border-top: 1px solid #e2e8f0;
  padding-top: 16px;
}

.penjahit-box h2 {
  margin: 0 0 10px;
  font-size: 1.1rem;
}

.penjahit-box p {
  margin: 4px 0;
  color: #475569;
}

.btn-secondary {
  display: inline-flex;
  margin-top: 12px;
  padding: 9px 14px;
  border-radius: 8px;
  text-decoration: none;
  background: #fff;
  color: #0f172a;
  border: 1px solid #cbd5e1;
  font-size: 0.9rem;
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
</style>