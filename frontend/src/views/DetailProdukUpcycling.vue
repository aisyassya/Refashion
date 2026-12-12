<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

const produkId = computed(() => route.params.id);
const produk = ref(null);
const loading = ref(true);
const deleting = ref(false);
const errorMsg = ref('');

const isPemilikProduk = computed(() => {
  if (!produk.value || !pengguna.value) return false;
  return Number(produk.value.penjahit_id) === Number(pengguna.value.id);
});

async function muatDetail() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api(`/produk-upcycling/${produkId.value}`);
    produk.value = data.produk || data.data || data;
  } catch (err) {
    errorMsg.value = err.message || 'Produk tidak ditemukan';
  } finally {
    loading.value = false;
  }
}

async function hapusProdukIni() {
  if (!produk.value) return;
  const yakin = window.confirm('Yakin ingin menghapus produk upcycling ini?');
  if (!yakin) return;

  deleting.value = true;
  errorMsg.value = '';
  try {
    await api(`/produk-upcycling/${produk.value.id}`, {
      method: 'DELETE',
    });
    router.push('/produk-upcycling');
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menghapus produk';
    deleting.value = false;
  }
}

onMounted(() => {
  muatDetail();
});
</script>

<template>
  <section class="detail-page">
    <div class="top-bar">
      <router-link to="/produk-upcycling" class="btn-secondary">
        ← Kembali ke Katalog
      </router-link>
    </div>

    <div v-if="loading" class="state-box">Memuat detail produk...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
      <router-link to="/produk-upcycling" class="btn-primary">
        Kembali ke Marketplace
      </router-link>
    </div>

    <article v-else-if="produk" class="detail-card">
      <div class="foto-panel">
        <img
          v-if="produk.ada_foto"
          :src="`/api/produk-upcycling/${produk.id}/foto`"
          :alt="produk.nama"
          class="foto-detail"
          @error="(e) => (e.target.style.display = 'none')"
        />
        <div v-else class="foto-placeholder">Tidak ada foto produk</div>
      </div>

      <div class="info-panel">
        <div class="badges">
          <span class="badge">{{ produk.kategori || 'lainnya' }}</span>
          <span class="badge muted">{{ produk.status || 'tersedia' }}</span>
        </div>

        <h1>{{ produk.nama }}</h1>
        <p class="harga">{{ rupiah(produk.harga) }}</p>

        <dl class="spesifikasi">
          <div>
            <dt>Penjahit</dt>
            <dd>
              {{ produk.nama_penjahit || '-' }}
              <span v-if="produk.kota_penjahit">({{ produk.kota_penjahit }})</span>
            </dd>
          </div>
          <div>
            <dt>Ukuran</dt>
            <dd>{{ produk.ukuran || 'All Size' }}</dd>
          </div>
          <div>
            <dt>Stok Tersedia</dt>
            <dd>{{ produk.stok }}</dd>
          </div>
          <div>
            <dt>Bahan Asal</dt>
            <dd>{{ produk.bahan_asal || '-' }}</dd>
          </div>
        </dl>

        <div class="deskripsi-box">
          <h2>Deskripsi Produk</h2>
          <p>{{ produk.deskripsi }}</p>
        </div>

        <div v-if="isPemilikProduk" class="owner-actions">
          <router-link
            :to="`/produk-upcycling/${produk.id}/edit`"
            class="btn-primary"
          >
            Edit Produk
          </router-link>
          <button
            type="button"
            class="btn-danger"
            :disabled="deleting"
            @click="hapusProdukIni"
          >
            {{ deleting ? 'Menghapus...' : 'Hapus Produk' }}
          </button>
        </div>
      </div>
    </article>
  </section>
</template>

<style scoped>
.detail-page {
  max-width: 1020px;
  margin: 0 auto;
  padding: 24px 16px;
}

.top-bar {
  margin-bottom: 18px;
}

.detail-card,
.state-box {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
}

.detail-card {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  overflow: hidden;
}

@media (max-width: 780px) {
  .detail-card {
    grid-template-columns: 1fr;
  }
}

.foto-panel {
  background: #f8fafc;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.foto-detail {
  width: 100%;
  height: 100%;
  max-height: 440px;
  object-fit: cover;
}

.foto-placeholder {
  color: #94a3b8;
  font-size: 0.95rem;
}

.info-panel {
  padding: 24px;
}

.badges {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #0f172a;
  text-transform: capitalize;
}

.badge.muted {
  color: #475569;
}

.info-panel h1 {
  margin: 0 0 8px;
  font-size: 1.55rem;
}

.harga {
  margin: 0 0 18px;
  font-size: 1.3rem;
  font-weight: 700;
}

.spesifikasi {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  margin: 0 0 20px;
  padding: 14px;
  border-radius: 8px;
  background: #f8fafc;
}

@media (max-width: 520px) {
  .spesifikasi {
    grid-template-columns: 1fr;
  }
}

.spesifikasi dt {
  font-size: 0.78rem;
  color: #64748b;
}

.spesifikasi dd {
  margin: 2px 0 0;
  font-size: 0.92rem;
  font-weight: 500;
}

.deskripsi-box h2 {
  margin: 0 0 6px;
  font-size: 1rem;
}

.deskripsi-box p {
  margin: 0;
  color: #334155;
  line-height: 1.55;
  white-space: pre-line;
}

.owner-actions {
  display: flex;
  gap: 10px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}

.state-box {
  padding: 32px 20px;
  text-align: center;
}

.state-box.error {
  border-color: #fecaca;
  color: #b91c1c;
}

.btn-primary,
.btn-secondary,
.btn-danger {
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

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
