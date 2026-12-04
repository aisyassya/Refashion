<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';
import { tambahKeranjangApi } from '../api/upcyclingTransaksi';

const route = useRoute();
const { pengguna } = useAuth();

const penjahit = ref(null);
const loading = ref(true);
const errorMsg = ref('');
const suksesMsg = ref('');
const addingId = ref(null);

const isPembeli = computed(() => pengguna.value?.peran === 'pembeli');

async function muatDetail() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api(`/penjahit/${route.params.id}`);
    penjahit.value = data.penjahit || null;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat detail penjahit';
  } finally {
    loading.value = false;
  }
}

async function handleTambahKeranjang(produk) {
  errorMsg.value = '';
  suksesMsg.value = '';
  addingId.value = produk.id;
  try {
    await tambahKeranjangApi(produk.id, 1);
    suksesMsg.value = `"${produk.nama}" berhasil ditambahkan ke keranjang.`;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menambahkan produk ke keranjang';
  } finally {
    addingId.value = null;
  }
}

onMounted(muatDetail);
</script>

<template>
  <section class="detail-penjahit-page">
    <router-link to="/penjahit" class="back-link">&larr; Kembali ke Daftar Penjahit</router-link>

    <div v-if="loading" class="state-box">Memuat detail penjahit...</div>

    <div v-else-if="errorMsg && !penjahit" class="state-box error">
      <p>{{ errorMsg }}</p>
    </div>

    <template v-else-if="penjahit">
      <div class="profil-card">
        <h1>{{ penjahit.nama }}</h1>
        <p><strong>Lokasi / Alamat:</strong> {{ penjahit.alamat || 'Belum dicantumkan' }}</p>
        <p><strong>No. HP:</strong> {{ penjahit.no_hp || 'Belum dicantumkan' }}</p>
        <p>
          <strong>Produk Tersedia:</strong> {{ penjahit.jumlah_produk_tersedia }} •
          <strong>Total Produk Upcycling:</strong> {{ penjahit.total_produk_upcycling }}
        </p>
      </div>

      <p v-if="suksesMsg" class="notif-sukses">{{ suksesMsg }}</p>
      <p v-if="errorMsg" class="notif-error">{{ errorMsg }}</p>

      <h2>Produk Upcycling oleh {{ penjahit.nama }}</h2>

      <div v-if="!penjahit.produk || penjahit.produk.length === 0" class="state-box">
        Penjahit ini belum memiliki produk upcycling.
      </div>

      <div v-else class="produk-grid">
        <article v-for="p in penjahit.produk" :key="p.id" class="produk-card">
          <div class="thumb-wrap">
            <img
              v-if="p.ada_foto"
              :src="`/api/produk-upcycling/${p.id}/foto`"
              :alt="p.nama"
              class="produk-thumb"
              @error="(e) => (e.target.style.display = 'none')"
            />
            <div v-else class="thumb-placeholder">Tanpa Foto</div>
          </div>

          <div class="produk-body">
            <h3>{{ p.nama }}</h3>
            <p class="meta">{{ p.kategori }} • {{ p.ukuran }} • Stok: {{ p.stok }}</p>
            <p class="harga">{{ rupiah(p.harga) }}</p>

            <div class="actions">
              <button
                v-if="isPembeli"
                type="button"
                class="btn-primary full"
                :disabled="addingId === p.id || p.status !== 'tersedia' || Number(p.stok) < 1"
                @click="handleTambahKeranjang(p)"
              >
                {{ addingId === p.id ? 'Menambahkan...' : 'Tambah ke Keranjang' }}
              </button>
              <router-link :to="`/produk-upcycling/${p.id}`" class="btn-secondary full">
                Detail Produk
              </router-link>
            </div>
          </div>
        </article>
      </div>
    </template>
  </section>
</template>

<style scoped>
.detail-penjahit-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 16px;
}

.back-link {
  display: inline-block;
  margin-bottom: 16px;
  text-decoration: none;
  color: #334155;
}

.profil-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px;
  background: #fff;
  margin-bottom: 20px;
}

.profil-card h1 {
  margin: 0 0 8px;
}

.profil-card p {
  margin: 4px 0;
  color: #475569;
}

.notif-sukses {
  padding: 10px 14px;
  border-radius: 8px;
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.notif-error {
  padding: 10px 14px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.produk-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 900px) {
  .produk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .produk-grid {
    grid-template-columns: 1fr;
  }
}

.produk-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.thumb-wrap {
  height: 180px;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
}

.produk-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-placeholder {
  color: #94a3b8;
}

.produk-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.produk-body h3 {
  margin: 0 0 4px;
}

.meta {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #64748b;
}

.harga {
  margin: auto 0 12px;
  font-weight: 700;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.state-box {
  padding: 28px 16px;
  text-align: center;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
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

.btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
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