<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';

const router = useRouter();

const items = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const removingId = ref(null);

const totalHarga = computed(() =>
  items.value.reduce((acc, item) => acc + Number(item.harga || 0), 0),
);

async function muatKeranjang() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api('/transaksi-pakaian/keranjang');
    items.value = Array.isArray(data.items) ? data.items : [];
  } catch (err) {
    errorMsg.value = err.message || 'Terjadi kesalahan saat memuat keranjang';
  } finally {
    loading.value = false;
  }
}

async function hapusItem(pakaianId) {
  removingId.value = pakaianId;
  errorMsg.value = '';
  try {
    const data = await api(`/transaksi-pakaian/keranjang/${pakaianId}`, {
      method: 'DELETE',
    });
    items.value = Array.isArray(data.items)
      ? data.items
      : items.value.filter((item) => item.pakaian_id !== pakaianId);
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menghapus item';
  } finally {
    removingId.value = null;
  }
}

function lanjutCheckout() {
  router.push('/checkout-pakaian');
}

onMounted(() => {
  muatKeranjang();
});
</script>

<template>
  <section class="keranjang-page">
    <header class="page-header">
      <div>
        <h1>Keranjang Pakaian Rusak</h1>
        <p>Daftar pakaian rusak pilihanmu sebelum proses checkout.</p>
      </div>
      <router-link to="/pakaian-rusak" class="btn-secondary">
        Tambah Pakaian
      </router-link>
    </header>

    <div v-if="loading" class="state-box">Memuat keranjang...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
      <button type="button" class="btn-secondary" @click="muatKeranjang">
        Coba Lagi
      </button>
    </div>

    <div v-else-if="items.length === 0" class="state-box empty">
      <p>Keranjang pakaian rusak masih kosong.</p>
      <router-link to="/pakaian-rusak" class="btn-primary">
        Jelajahi Pakaian Rusak
      </router-link>
    </div>

    <div v-else class="keranjang-grid">
      <div class="item-list">
        <article
          v-for="item in items"
          :key="item.id ?? item.pakaian_id"
          class="item-card"
        >
          <img
            :src="`/api/pakaian-rusak/${item.pakaian_id}/foto`"
            :alt="item.nama || 'Pakaian rusak'"
            class="item-thumb"
            @error="(e) => (e.target.style.display = 'none')"
          />

          <div class="item-info">
            <h3>{{ item.nama }}</h3>
            <p class="meta">
              Ukuran {{ item.ukuran || '-' }} • Kerusakan: {{ item.kerusakan || '-' }}
            </p>
            <p class="meta">Pemilik: {{ item.nama_pemilik || item.pemilik_nama || '-' }}</p>
            <p class="harga">{{ rupiah(item.harga) }}</p>
          </div>

          <div class="item-actions">
            <router-link
              :to="`/pakaian-rusak/${item.pakaian_id}`"
              class="btn-link"
            >
              Detail
            </router-link>
            <button
              type="button"
              class="btn-danger"
              :disabled="removingId === item.pakaian_id"
              @click="hapusItem(item.pakaian_id)"
            >
              {{ removingId === item.pakaian_id ? 'Menghapus...' : 'Hapus' }}
            </button>
          </div>
        </article>
      </div>

      <aside class="ringkasan-card">
        <h2>Ringkasan Pesanan</h2>
        <div class="ringkasan-row">
          <span>Jumlah Item</span>
          <strong>{{ items.length }}</strong>
        </div>
        <div class="ringkasan-row total">
          <span>Total Harga</span>
          <strong>{{ rupiah(totalHarga) }}</strong>
        </div>
        <button
          type="button"
          class="btn-primary full"
          :disabled="items.length === 0"
          @click="lanjutCheckout"
        >
          Lanjut ke Checkout
        </button>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.keranjang-page {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.keranjang-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
  align-items: start;
}

@media (max-width: 820px) {
  .keranjang-grid {
    grid-template-columns: 1fr;
  }
}

.item-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.item-thumb {
  width: 76px;
  height: 76px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-info h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
}

.meta {
  margin: 2px 0;
  font-size: 0.875rem;
  color: #64748b;
}

.harga {
  margin: 6px 0 0;
  font-weight: 600;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.ringkasan-card {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.ringkasan-card h2 {
  margin: 0 0 14px;
  font-size: 1.15rem;
}

.ringkasan-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 0.95rem;
}

.ringkasan-row.total {
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  margin-bottom: 18px;
  font-size: 1.05rem;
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
.btn-secondary,
.btn-danger,
.btn-link {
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

.btn-primary.full {
  width: 100%;
}

.btn-secondary {
  background: #fff;
  color: #0f172a;
  border-color: #cbd5e1;
}

.btn-danger {
  background: #fff;
  color: #b91c1c;
  border-color: #fecaca;
}

.btn-link {
  padding: 4px 8px;
  color: #334155;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>