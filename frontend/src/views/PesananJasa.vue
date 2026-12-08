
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
const hargaBaru = ref({});

const isPenjahit = () => pengguna.value?.peran === 'penjahit';

function formatTanggal(tanggal) {
  if (!tanggal) return '-';
  return new Date(tanggal).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function labelStatus(status) {
  const labels = {
    menunggu_konfirmasi: 'Menunggu Konfirmasi',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
    dikerjakan: 'Sedang Dikerjakan',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
  };
  return labels[status] || status;
}

async function muatPesanan() {
  loading.value = true;
  errorMsg.value = '';

  try {
    const data = await api('/pesanan-jasa');
    pesananList.value = Array.isArray(data.pesanan)
      ? data.pesanan
      : Array.isArray(data)
        ? data
        : [];

    for (const item of pesananList.value) {
      hargaBaru.value[item.id] = item.estimasi_harga;
    }
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat pesanan jasa';
  } finally {
    loading.value = false;
  }
}

async function ubahStatus(pesanan, status) {
  updatingId.value = pesanan.id;
  errorMsg.value = '';

  try {
    const body = { status };

    if (status === 'diterima') {
      const harga = Number(hargaBaru.value[pesanan.id]);

      if (!Number.isInteger(harga) || harga < 0) {
        errorMsg.value = 'Estimasi harga harus berupa angka minimal 0.';
        return;
      }

      body.estimasi_harga = harga;
    }

    await api(`/pesanan-jasa/${pesanan.id}/status`, {
      method: 'PATCH',
      body,
    });

    await muatPesanan();
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memperbarui pesanan';
  } finally {
    updatingId.value = null;
  }
}

onMounted(muatPesanan);
</script>

<template>
  <section class="pesanan-page">
    <header class="page-header">
      <div>
        <h1>Pesanan Jasa Jahit</h1>
        <p>
          Kelola pesanan dan pantau proses pengerjaan jasa jahit.
        </p>
      </div>
      <router-link
        v-if="!isPenjahit()"
        to="/layanan-jahit"
        class="btn-secondary"
      >
        Cari Layanan Jahit
      </router-link>
    </header>

    <div v-if="errorMsg" class="alert-error" role="alert">
      {{ errorMsg }}
    </div>

    <div v-if="loading" class="state-box">
      Memuat daftar pesanan...
    </div>

    <div v-else-if="pesananList.length === 0" class="state-box">
      <p>Belum ada pesanan jasa jahit.</p>
    </div>

    <div v-else class="pesanan-list">
      <article
        v-for="pesanan in pesananList"
        :key="pesanan.id"
        class="pesanan-card"
      >
        <div class="pesanan-top">
          <div>
            <span class="kode">Pesanan #{{ pesanan.id }}</span>
            <h3>{{ pesanan.nama_layanan }}</h3>
            <p class="tanggal">
              Dibuat: {{ formatTanggal(pesanan.dibuat_pada) }}
            </p>
          </div>

          <span class="badge">
            {{ labelStatus(pesanan.status) }}
          </span>
        </div>

        <div class="pesanan-meta">
          <div>
            <strong>Kategori:</strong> {{ pesanan.kategori || '-' }}
          </div>
          <div>
            <strong>Jumlah:</strong> {{ pesanan.jumlah }}
          </div>
          <div>
            <strong>Estimasi pengerjaan:</strong>
            {{ pesanan.estimasi_hari || '-' }} hari
          </div>
          <div>
            <strong>Estimasi harga:</strong>
            {{ rupiah(pesanan.estimasi_harga) }}
          </div>
        </div>

        <div v-if="isPenjahit()" class="detail-orang">
          <p><strong>Pemesan:</strong> {{ pesanan.nama_pembeli }}</p>
          <p><strong>No. HP:</strong> {{ pesanan.no_hp_pembeli || '-' }}</p>
          <p><strong>Alamat:</strong> {{ pesanan.alamat_pembeli || '-' }}</p>
        </div>

        <div v-else class="detail-orang">
          <p><strong>Penjahit:</strong> {{ pesanan.nama_penjahit }}</p>
          <p><strong>No. HP:</strong> {{ pesanan.no_hp_penjahit || '-' }}</p>
        </div>

        <p class="catatan">
          <strong>Permintaan:</strong>
          {{ pesanan.catatan_permintaan }}
        </p>

        <p v-if="pesanan.catatan_ukuran" class="catatan">
          <strong>Catatan ukuran:</strong>
          {{ pesanan.catatan_ukuran }}
        </p>

        <div
          v-if="isPenjahit() && pesanan.status === 'menunggu_konfirmasi'"
          class="aksi"
        >
          <label :for="`harga-${pesanan.id}`">
            Estimasi harga baru (Rp)
          </label>
          <input
            :id="`harga-${pesanan.id}`"
            v-model.number="hargaBaru[pesanan.id]"
            type="number"
            min="0"
            step="1"
          />

          <button
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan, 'diterima')"
          >
            Terima Pesanan
          </button>

          <button
            class="btn-danger"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan, 'ditolak')"
          >
            Tolak Pesanan
          </button>
        </div>

        <div
          v-if="isPenjahit() && pesanan.status === 'diterima'"
          class="aksi"
        >
          <button
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan, 'dikerjakan')"
          >
            Mulai Pengerjaan
          </button>
        </div>

        <div
          v-if="isPenjahit() && pesanan.status === 'dikerjakan'"
          class="aksi"
        >
          <button
            class="btn-primary"
            :disabled="updatingId === pesanan.id"
            @click="ubahStatus(pesanan, 'selesai')"
          >
            Tandai Selesai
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

.page-header,
.pesanan-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 6px;
}

.page-header p,
.tanggal {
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
  background: white;
}

.kode,
.tanggal {
  font-size: 0.85rem;
  color: #64748b;
}

.badge {
  padding: 6px 10px;
  border-radius: 20px;
  background: #e0f2fe;
  color: #075985;
  font-size: 0.8rem;
}

.pesanan-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 16px 0;
}

.detail-orang,
.catatan {
  color: #334155;
  font-size: 0.9rem;
}

.aksi {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
}

.aksi label {
  width: 100%;
}

.aksi input {
  max-width: 220px;
  padding: 9px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
}

.btn-primary,
.btn-secondary,
.btn-danger {
  display: inline-flex;
  padding: 9px 14px;
  border-radius: 8px;
  cursor: pointer;
  text-decoration: none;
  border: 1px solid transparent;
}

.btn-primary {
  background: #0f172a;
  color: white;
}

.btn-secondary {
  background: white;
  color: #0f172a;
  border-color: #cbd5e1;
}

.btn-danger {
  background: white;
  color: #b91c1c;
  border-color: #fecaca;
}

.alert-error {
  padding: 12px;
  margin-bottom: 14px;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: 8px;
}

.state-box {
  text-align: center;
  padding: 30px;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .page-header,
  .pesanan-top {
    flex-direction: column;
  }

  .pesanan-meta {
    grid-template-columns: 1fr;
  }
}
</style>
