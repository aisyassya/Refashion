<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { tambahKeranjangApi } from '../api/upcyclingTransaksi';

const { pengguna } = useAuth();

const produkList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const suksesMsg = ref('');
const addingId = ref(null);
const cari = ref('');
const kategori = ref('');
const hanyaMilikSaya = ref(false);

const isPenjahit = computed(() => pengguna.value?.peran === 'penjahit');
const isPembeli = computed(() => pengguna.value?.peran === 'pembeli');

const KATEGORI_OPSI = [
  { value: '', label: 'Semua Kategori' },
  { value: 'atasan', label: 'Atasan' },
  { value: 'bawahan', label: 'Bawahan' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'dress', label: 'Dress' },
  { value: 'tas', label: 'Tas' },
  { value: 'aksesoris', label: 'Aksesoris' },
  { value: 'lainnya', label: 'Lainnya' },
];

async function muatProduk() {
  loading.value = true;
  errorMsg.value = '';
  try {
    if (hanyaMilikSaya.value && isPenjahit.value) {
      const data = await api('/produk-upcycling/saya');
      const semua = Array.isArray(data.produk) ? data.produk : [];
      produkList.value = semua.filter((item) => {
        const cocokCari =
          !cari.value.trim() ||
          String(item.nama || '').toLowerCase().includes(cari.value.trim().toLowerCase()) ||
          String(item.deskripsi || '').toLowerCase().includes(cari.value.trim().toLowerCase()) ||
          String(item.bahan_asal || '').toLowerCase().includes(cari.value.trim().toLowerCase());
        const cocokKategori = !kategori.value || item.kategori === kategori.value;
        return cocokCari && cocokKategori;
      });
      return;
    }

    const params = new URLSearchParams();
    if (cari.value.trim()) params.set('cari', cari.value.trim());
    if (kategori.value) params.set('kategori', kategori.value);

    const qs = params.toString();
    const url = qs ? `/produk-upcycling?${qs}` : '/produk-upcycling';
    const data = await api(url);
    produkList.value = Array.isArray(data.produk) ? data.produk : [];
  } catch (err) {
    errorMsg.value = err.message || 'Terjadi kesalahan saat memuat produk upcycling';
  } finally {
    loading.value = false;
  }
}

async function handleTambahKeranjang(item) {
  errorMsg.value = '';
  suksesMsg.value = '';
  addingId.value = item.id;
  try {
    await tambahKeranjangApi(item.id, 1);
    suksesMsg.value = `"${item.nama}" berhasil ditambahkan ke keranjang.`;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menambahkan produk ke keranjang';
  } finally {
    addingId.value = null;
  }
}

function toggleMilikSaya() {
  hanyaMilikSaya.value = !hanyaMilikSaya.value;
  muatProduk();
}

function resetFilter() {
  cari.value = '';
  kategori.value = '';
  hanyaMilikSaya.value = false;
  muatProduk();
}

onMounted(() => {
  muatProduk();
});
</script>

<template>
  <section class="upcycling-page">
    <header class="page-header">
      <div>
        <h1>{{ hanyaMilikSaya ? 'Produk Upcycling Saya' : 'Marketplace Produk Upcycling' }}</h1>
        <p>Koleksi busana dan produk kreatif hasil daur ulang pakaian oleh penjahit.</p>
      </div>
      <div class="header-actions">
        <router-link v-if="pengguna" to="/produk-upcycling/transaksi" class="btn-secondary">
          {{ isPenjahit ? 'Kelola Stok & Penjualan' : 'Keranjang & Pesanan Saya' }}
        </router-link>
        <template v-if="isPenjahit">
          <button type="button" class="btn-secondary" @click="toggleMilikSaya">
            {{ hanyaMilikSaya ? 'Lihat Semua Katalog' : 'Produk Saya' }}
          </button>
          <router-link to="/produk-upcycling/tambah" class="btn-primary">
            + Unggah Produk
          </router-link>
        </template>
      </div>
    </header>

    <p v-if="suksesMsg" class="notif-sukses">{{ suksesMsg }}</p>

    <form class="filter-bar" @submit.prevent="muatProduk">
      <input
        v-model="cari"
        type="text"
        placeholder="Cari nama produk, deskripsi, atau bahan asal..."
        class="search-input"
      />
      <select v-model="kategori" class="category-select" @change="muatProduk">
        <option
          v-for="opt in KATEGORI_OPSI"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
      <button type="submit" class="btn-primary">Cari</button>
      <button
        v-if="cari || kategori || hanyaMilikSaya"
        type="button"
        class="btn-secondary"
        @click="resetFilter"
      >
        Reset
      </button>
    </form>

    <div v-if="loading" class="state-box">Memuat produk upcycling...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
      <button type="button" class="btn-secondary" @click="muatProduk">
        Coba Lagi
      </button>
    </div>

    <div v-else-if="produkList.length === 0" class="state-box">
      <p>Belum ada produk upcycling yang sesuai dengan filter saat ini.</p>
      <button
        v-if="cari || kategori || hanyaMilikSaya"
        type="button"
        class="btn-secondary"
        @click="resetFilter"
      >
        Tampilkan Semua Produk
      </button>
    </div>

    <div v-else class="produk-grid">
      <article v-for="item in produkList" :key="item.id" class="produk-card">
        <div class="thumb-wrap">
          <img
            v-if="item.ada_foto"
            :src="`/api/produk-upcycling/${item.id}/foto`"
            :alt="item.nama"
            class="produk-thumb"
            @error="(e) => (e.target.style.display = 'none')"
          />
          <div v-else class="thumb-placeholder">Tanpa Foto</div>
        </div>

        <div class="produk-body">
          <div class="top-meta">
            <span class="kategori-tag">{{ item.kategori || 'lainnya' }}</span>
            <span class="stok-tag">
              {{ item.status === 'tersedia' ? `Stok: ${item.stok}` : item.status }}
            </span>
          </div>

          <h3>{{ item.nama }}</h3>
          <p class="penjahit">Oleh: {{ item.nama_penjahit || 'Penjahit' }}</p>
          <p class="harga">{{ rupiah(item.harga) }}</p>

          <div class="card-actions">
            <button
              v-if="isPembeli"
              type="button"
              class="btn-primary full"
              :disabled="addingId === item.id || item.status !== 'tersedia' || Number(item.stok) < 1"
              @click="handleTambahKeranjang(item)"
            >
              {{ addingId === item.id ? 'Menambahkan...' : 'Tambah ke Keranjang' }}
            </button>

            <router-link
              :to="`/produk-upcycling/${item.id}`"
              class="btn-secondary full"
            >
              Lihat Detail
            </router-link>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.upcycling-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.notif-sukses {
  margin: 0 0 16px;
  padding: 10px 14px;
  border-radius: 8px;
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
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
  font-size: 0.95rem;
}

.category-select {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
  background: #fff;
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
  height: 190px;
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
  font-size: 0.9rem;
}

.produk-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 0.78rem;
}

.kategori-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
  text-transform: capitalize;
}

.stok-tag {
  color: #64748b;
  text-transform: capitalize;
}

.produk-body h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
}

.penjahit {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #64748b;
}

.harga {
  margin: 0 0 14px;
  font-weight: 700;
  font-size: 1rem;
  margin-top: auto;
}

.card-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.state-box {
  padding: 32px 20px;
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
  font-size: 0.9rem;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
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

.btn-secondary.full,
.btn-primary.full {
  width: 100%;
}
</style>
