<script setup>
import { onMounted, ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';

const { pengguna } = useAuth();

const pesananList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const updatingId = ref(null);

function formatTanggal(tanggal) {
  if (!tanggal) return '-';
  return new Date(tanggal).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

async function muatPesanan() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api('/transaksi-pakaian/pesanan');
    pesananList.value = Array.isArray(data.pesanan) ? data.pesanan : [];
  } catch (err) {
    errorMsg.value = err.message || 'Terjadi kesalahan saat memuat pesanan';
  } finally {
    loading.value = false;
  }
}

async function ubahStatus(pesananId, statusBaru) {
  updatingId.value = pesananId;
  errorMsg.value = '';
  try {
    const data = await api(`/transaksi-pakaian/pesanan/${pesananId}/status`, {
      method: 'PATCH',
      body: { status_pesanan: statusBaru },
    });
    const updated = data.pesanan;
    if (updated) {
      pesananList.value = pesananList.value.map((item) =>
        item.id === pesananId ? updated : item,
      );
    } else {
      await muatPesanan();
    }
  } catch (err) {
    errorMsg.value = err.message || 'Gagal mengubah status pesanan';
  } finally {
    updatingId.value = null;
  }
}

function isPemilik(pesanan) {
  return Boolean(pengguna.value && Number(pesanan.pemilik_id) === Number(pengguna.value.id));
}

function isPenjahitPembeli(pesanan) {
  return Boolean(pengguna.value && Number(pesanan.penjahit_id) === Number(pengguna.value.id));
}

onMounted(() => {
  muatPesanan();
});
</script>

<template>
  <section class="pesanan-page">
    <header class="page-header">
      <div>
        <h1>Pesanan Pakaian Rusak</h1>
        <p>Pantau status transaksi, pengiriman, dan penyelesaian pesanan pakaian rusak.</p>
      </div>
      <router-link to="/pakaian-rusak" class="btn-secondary">
        Katalog Pakaian Rusak
      </router-link>
    </header>

    <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

    <div v-if="loading" class="state-box">Memuat daftar pesanan...</div>

    <div v-else-if="pesananList.length === 0" class="state-box">
      <p>Belum ada pesanan pakaian rusak.</p>
      <router-link to="/pakaian-rusak" class="btn-primary">
        Jelajahi Pakaian Rusak
      </router-link>
    </div>

    <div v-else class="pesanan-list">
      <article v-for="pesanan in pesananList" :key="pesanan.id" class="pesanan-card">
        <div class="pesanan-top">
          <div>
            <span class="kode">{{ pesanan.kode_pesanan }}</span>
            <h3>{{ pesanan.nama_pakaian || `Pakaian #${pesanan.pakaian_id}` }}</h3>
            <p class="tanggal">Dibuat: {{ formatTanggal(pesanan.dibuat_pada) }}</p>
          </div>
          <div class="badges">
            <span class="badge status">{{ pesanan.status_pesanan }}</span>
            <span class="badge bayar">{{ pesanan.status_pembayaran || 'dibayar' }}</span>
          </div>
        </div>

        <div class="pesanan-meta">
          <div>
            <strong>Harga:</strong> {{ rupiah(pesanan.harga) }}
          </div>
          <div>
            <strong>Metode:</strong> {{ pesanan.metode_pembayaran || '-' }}
          </div>
          <div>
            <strong>Penjahit Pembeli:</strong> {{ pesanan.nama_penjahit || `#${pesanan.penjahit_id}` }}
          </div>
          <div>
            <strong>Pemilik Pakaian:</strong> {{ pesanan.nama_pemilik || `#${pesanan.pemilik_id}` }}
          </div>
        </div>

        <p class="alamat">
          <strong>Alamat Pengiriman:</strong> {{ pesanan.alamat_pengiriman }}
        </p>
        <p v-if="pesanan.catatan" class="catatan">
          <strong>Catatan:</strong> {{ pesanan.catatan }}
        </p>

        <div class="pesanan-actions">
          <button
            v-if="isPemilik(pesanan) && pesanan.status_pesanan === 'menunggu_konfirmasi'"
            type="button"
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan.id, 'diproses')"
          >
            Proses Pesanan
          </button>

          <button
            v-if="isPemilik(pesanan) && pesanan.status_pesanan === 'diproses'"
            type="button"
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan.id, 'dikirim')"
          >
            Tandai Dikirim
          </button>

          <button
            v-if="isPenjahitPembeli(pesanan) && pesanan.status_pesanan === 'dikirim'"
            type="button"
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan.id, 'selesai')"
          >
            Konfirmasi Selesai
          </button>

          <button
            v-if="
              (isPemilik(pesanan) || isPenjahitPembeli(pesanan)) &&
              ['menunggu_konfirmasi', 'diproses'].includes(pesanan.status_pesanan)
            "
            type="button"
            class="btn-danger"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan.id, 'dibatalkan')"
          >
            Batalkan
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.pesanan-page {
  max-width: 960px;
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

.pesanan-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pesanan-card,
.state-box {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.pesanan-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.kode {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
}

.pesanan-top h3 {
  margin: 2px 0;
  font-size: 1.1rem;
}

.tanggal {
  margin: 0;
  font-size: 0.82rem;
  color: #64748b;
}

.badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #0f172a;
}

.pesanan-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
  font-size: 0.9rem;
  margin-bottom: 10px;
}

@media (max-width: 640px) {
  .pesanan-meta {
    grid-template-columns: 1fr;
  }
}

.alamat,
.catatan {
  margin: 6px 0;
  font-size: 0.9rem;
  color: #334155;
}

.pesanan-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.alert-error {
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.state-box {
  text-align: center;
  padding: 32px 20px;
}

.btn-primary,
.btn-secondary,
.btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.88rem;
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