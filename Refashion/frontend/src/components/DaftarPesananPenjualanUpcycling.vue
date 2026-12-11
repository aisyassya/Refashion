<script setup>
import { ref, onMounted } from 'vue';
import {
  ambilPesananSayaApi,
  ambilRiwayatPenjualanApi,
  konfirmasiPembayaranApi,
  ubahStatusPesananApi,
} from '../api/upcyclingTransaksi';
import { LANGKAH_UPCYCLING, METODE_BAYAR, tanggalWaktu } from '../lib/format';
import LencanaStatus from './LencanaStatus.vue';
import LiniPesanan from './LiniPesanan.vue';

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
  <section class="trx-kolom" aria-labelledby="judul-pesanan-up">
    <h2 id="judul-pesanan-up" class="trx-judul-seksi">
      {{ mode === 'penjahit' ? 'Pesanan masuk' : 'Pesanan saya' }}
    </h2>

    <p v-if="pesanError" class="trx-galat" role="alert">{{ pesanError }}</p>
    <p v-if="loading" role="status">Memuat pesanan...</p>

    <div v-else-if="daftar.length === 0" class="trx-kosong">
      <h2>Belum ada pesanan</h2>
      <p>{{ mode === 'penjahit' ? 'Pesanan dari pembeli akan muncul di sini.' : 'Pesanan yang sudah kamu checkout akan muncul di sini.' }}</p>
    </div>

    <ul v-else class="trx-daftar">
      <li v-for="p in daftar" :key="p.id">
        <article class="pesanan">
          <header class="pesanan-kepala">
            <strong>{{ p.kode_pesanan }}</strong>
            <LencanaStatus :status="p.status_pesanan" />
          </header>

          <div class="pesanan-badan">
            <p class="pesanan-sub">
              {{ mode === 'pembeli' ? `Dibuat oleh ${p.nama_penjahit}` : `Dipesan oleh ${p.nama_pembeli}` }}
              &middot; {{ tanggalWaktu(p.dibuat_pada) }}
            </p>

            <p v-if="p.status_pesanan === 'dibatalkan'" class="pesanan-batal-info">
              Pesanan dibatalkan. Stok produk sudah dikembalikan.
            </p>
            <LiniPesanan v-else :langkah="LANGKAH_UPCYCLING" :status="p.status_pesanan" />

            <ul class="pesanan-barang">
              <li v-for="it in p.items" :key="it.id">
                <span>{{ it.nama_produk }} &times; {{ it.jumlah }}</span>
                <span>{{ formatRupiah(it.subtotal) }}</span>
              </li>
            </ul>

            <dl class="pesanan-rincian">
              <div v-if="mode === 'penjahit'">
                <dt>Kontak pembeli</dt>
                <dd>{{ p.no_hp_pembeli || 'Belum mengisi nomor HP' }}</dd>
              </div>
              <div>
                <dt>Pembayaran</dt>
                <dd>
                  {{ METODE_BAYAR[p.metode_pembayaran] || p.metode_pembayaran }}
                  <LencanaStatus :status="p.status_pembayaran" jenis="bayar" />
                </dd>
              </div>
              <div>
                <dt>Alamat pengiriman</dt>
                <dd>{{ p.alamat_pengiriman }}</dd>
              </div>
              <div v-if="p.no_resi">
                <dt>Nomor resi</dt>
                <dd>{{ p.no_resi }}</dd>
              </div>
            </dl>

            <p v-if="p.catatan" class="pesanan-catatan"><strong>Catatan:</strong> {{ p.catatan }}</p>

            <div class="pesanan-total">
              <span>Total</span>
              <strong>{{ formatRupiah(p.total_harga) }}</strong>
            </div>

            <div class="pesanan-aksi">
              <template v-if="mode === 'penjahit'">
                <button v-if="p.status_pembayaran === 'menunggu_pembayaran' && p.status_pesanan !== 'dibatalkan'" type="button" class="tombol tombol-kuning tombol-kecil" @click="bayarSekarang(p.id)">
                  Tandai sudah dibayar
                </button>
                <button v-if="p.status_pesanan === 'menunggu_konfirmasi'" type="button" class="tombol tombol-biru tombol-kecil" @click="updateStatus(p.id, 'dikonfirmasi')">
                  Konfirmasi pesanan
                </button>
                <template v-if="p.status_pesanan === 'dikonfirmasi'">
                  <input v-model="resiInput[p.id]" type="text" placeholder="Nomor resi (boleh dikosongkan)" :aria-label="`Nomor resi ${p.kode_pesanan}`" />
                  <button type="button" class="tombol tombol-biru tombol-kecil" @click="updateStatus(p.id, 'dikirim')">Tandai sudah dikirim</button>
                </template>
                <button v-if="['menunggu_konfirmasi', 'dikonfirmasi'].includes(p.status_pesanan)" type="button" class="tombol tombol-garis tombol-kecil" @click="updateStatus(p.id, 'dibatalkan')">
                  Batalkan
                </button>
              </template>

              <template v-else>
                <button v-if="p.status_pembayaran === 'menunggu_pembayaran' && p.metode_pembayaran !== 'cod' && p.status_pesanan !== 'dibatalkan'" type="button" class="tombol tombol-kuning tombol-kecil" @click="bayarSekarang(p.id)">
                  Saya sudah bayar
                </button>
                <button v-if="p.status_pesanan === 'dikirim'" type="button" class="tombol tombol-kuning tombol-kecil" @click="updateStatus(p.id, 'selesai')">
                  Pesanan sudah kuterima
                </button>
                <button v-if="['menunggu_konfirmasi', 'dikonfirmasi'].includes(p.status_pesanan)" type="button" class="tombol tombol-garis tombol-kecil" @click="updateStatus(p.id, 'dibatalkan')">
                  Batalkan pesanan
                </button>
              </template>
            </div>
          </div>
        </article>
      </li>
    </ul>
  </section>
</template>
