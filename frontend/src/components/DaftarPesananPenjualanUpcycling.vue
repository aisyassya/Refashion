<script setup>
import { ref, onMounted } from 'vue';
import {
  ambilPesananSayaApi,
  ambilRiwayatPenjualanApi,
  konfirmasiPembayaranApi,
  ubahStatusPesananApi,
} from '../api/upcyclingTransaksi';

const props = defineProps({
  mode: {
    type: String,
    default: 'pembeli', // 'pembeli' | 'penjahit'
  },
});

const emit = defineEmits(['status-diperbarui']);

const daftar = ref([]);
const loading = ref(false);
const pesanError = ref('');
const resiInput = ref({});

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka || 0));

async function muatData() {
  loading.value = true;
  pesanError.value = '';
  try {
    if (props.mode === 'penjahit') {
      const data = await ambilRiwayatPenjualanApi();
      daftar.value = data.penjualan || [];
    } else {
      const data = await ambilPesananSayaApi();
      daftar.value = data.pesanan || [];
    }
  } catch (err) {
    pesanError.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function bayarSekarang(id) {
  pesanError.value = '';
  try {
    await konfirmasiPembayaranApi(id, 'dibayar');
    await muatData();
    emit('status-diperbarui');
  } catch (err) {
    pesanError.value = err.message;
  }
}

async function updateStatus(id, status_pesanan) {
  pesanError.value = '';
  try {
    await ubahStatusPesananApi(id, {
      status_pesanan,
      no_resi: resiInput.value[id] || undefined,
    });
    await muatData();
    emit('status-diperbarui');
  } catch (err) {
    pesanError.value = err.message;
  }
}

onMounted(muatData);
defineExpose({ muatData });
</script>

<template>
  <div class="box">
    <h2>
      {{ mode === 'penjahit' ? 'Riwayat Penjualan Upcycling' : 'Pesanan Saya (Upcycling)' }}
    </h2>

    <p v-if="pesanError" class="error">{{ pesanError }}</p>
    <p v-if="loading">Memuat data...</p>
    <p v-else-if="daftar.length === 0">Belum ada data transaksi.</p>

    <div v-else class="list">
      <div v-for="p in daftar" :key="p.id" class="card">
        <div class="head">
          <strong>{{ p.kode_pesanan }}</strong>
          <span>Total: <strong>{{ formatRupiah(p.total_harga) }}</strong></span>
        </div>

        <div class="meta">
          <span v-if="mode === 'pembeli'">Penjahit: {{ p.nama_penjahit }}</span>
          <span v-else>Pembeli: {{ p.nama_pembeli }} ({{ p.no_hp_pembeli || '-' }})</span>
          <span>Pembayaran: <strong>{{ p.status_pembayaran }}</strong> ({{ p.metode_pembayaran }})</span>
          <span>Status Pesanan: <strong>{{ p.status_pesanan }}</strong></span>
          <span v-if="p.no_resi">Resi: <strong>{{ p.no_resi }}</strong></span>
        </div>

        <ul class="items">
          <li v-for="it in p.items" :key="it.id">
            {{ it.nama_produk }} — {{ it.jumlah }} x {{ formatRupiah(it.harga_satuan) }} = {{ formatRupiah(it.subtotal) }}
          </li>
        </ul>

        <div class="actions">
          <button
            v-if="mode === 'pembeli' && p.status_pembayaran === 'menunggu_pembayaran'"
            type="button"
            @click="bayarSekarang(p.id)"
          >
            Konfirmasi Bayar
          </button>

          <template v-if="mode === 'penjahit'">
            <input
              v-model="resiInput[p.id]"
              type="text"
              placeholder="Nomor resi (opsional)"
            />
            <button
              v-if="p.status_pesanan === 'menunggu_konfirmasi'"
              type="button"
              @click="updateStatus(p.id, 'dikonfirmasi')"
            >
              Konfirmasi
            </button>
            <button
              v-if="['menunggu_konfirmasi', 'dikonfirmasi'].includes(p.status_pesanan)"
              type="button"
              @click="updateStatus(p.id, 'dikirim')"
            >
              Kirim Pesanan
            </button>
            <button
              v-if="['menunggu_konfirmasi', 'dikonfirmasi'].includes(p.status_pesanan)"
              type="button"
              @click="updateStatus(p.id, 'dibatalkan')"
            >
              Batalkan
            </button>
          </template>

          <template v-if="mode === 'pembeli'">
            <button
              v-if="p.status_pesanan === 'dikirim'"
              type="button"
              @click="updateStatus(p.id, 'selesai')"
            >
              Pesanan Diterima (Selesai)
            </button>
            <button
              v-if="['menunggu_konfirmasi', 'dikonfirmasi'].includes(p.status_pesanan)"
              type="button"
              @click="updateStatus(p.id, 'dibatalkan')"
            >
              Batalkan Pesanan
            </button>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.box { border: 1px solid #ddd; padding: 16px; border-radius: 8px; }
.list { display: flex; flex-direction: column; gap: 12px; }
.card { border: 1px solid #e5e7eb; padding: 12px; border-radius: 6px; }
.head { display: flex; justify-content: space-between; margin-bottom: 6px; }
.meta { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.9rem; color: #4b5563; margin-bottom: 8px; }
.items { margin: 0 0 10px 18px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.error { color: #b91c1c; }
</style>