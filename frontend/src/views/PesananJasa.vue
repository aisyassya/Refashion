<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { LANGKAH_JASA, METODE_BAYAR, PENGANTARAN, rupiah, tanggalWaktu } from '../lib/format';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';
import LencanaStatus from '../components/LencanaStatus.vue';
import LiniPesanan from '../components/LiniPesanan.vue';
import FotoPesananJasa from '../components/FotoPesananJasa.vue';

const { pengguna } = useAuth();
const pesananList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const prosesId = ref(null);

const penjahit = computed(() => pengguna.value?.peran === 'penjahit');
const FINAL = ['selesai', 'ditolak', 'dibatalkan'];

async function muat() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api('/pesanan-jasa');
    pesananList.value = Array.isArray(data.pesanan) ? data.pesanan : [];
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat pesanan jasa';
  } finally {
    loading.value = false;
  }
}

async function kirimPerubahan(pesanan, url, body) {
  prosesId.value = pesanan.id;
  errorMsg.value = '';
  try {
    const data = await api(`/pesanan-jasa/${pesanan.id}/${url}`, { method: 'PATCH', body });
    pesananList.value = pesananList.value.map((p) => (p.id === pesanan.id ? { ...p, ...data.pesanan } : p));
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memperbarui pesanan';
  } finally {
    prosesId.value = null;
  }
}
const ubahStatus = (p, status) => kirimPerubahan(p, 'status', { status });
const tandaiBayar = (p) => kirimPerubahan(p, 'pembayaran', { status_pembayaran: 'dibayar' });

onMounted(muat);
</script>

<template>
  <div>
    <KepalaTransaksi
      :judul="penjahit ? 'Pesanan jasa jahit' : 'Riwayat jasa jahit'"
      :deskripsi="penjahit ? 'Periksa foto barang, terima atau tolak, lalu kerjakan.' : 'Pantau pesanan jasa jahit yang kamu buat.'"
    >
      <RouterLink v-if="!penjahit" to="/jasa-jahit" class="tombol tombol-kuning">Cari jasa jahit</RouterLink>
    </KepalaTransaksi>

    <div class="wadah trx-halaman">
      <p v-if="errorMsg" class="trx-galat" role="alert">{{ errorMsg }}</p>
      <p v-if="loading" role="status">Memuat pesanan...</p>

      <div v-else-if="pesananList.length === 0" class="trx-kosong">
        <img src="/img/jahit.svg" alt="" />
        <h2>Belum ada pesanan jasa</h2>
        <p v-if="penjahit">Pesanan akan muncul di sini setelah pembeli memesan layananmu.</p>
        <p v-else>Pilih layanan jahit, unggah foto barangmu, lalu kirim pesanan.</p>
        <RouterLink v-if="penjahit" to="/layanan-jahit/kelola" class="tombol tombol-biru">Kelola layanan</RouterLink>
        <RouterLink v-else to="/jasa-jahit" class="tombol tombol-biru">Cari jasa jahit</RouterLink>
      </div>

      <ul v-else class="trx-daftar">
        <li v-for="p in pesananList" :key="p.id" class="trx-kartu pesanan-jasa">
          <div class="jasa-baris">
            <FotoPesananJasa v-if="p.ada_foto" :pesanan-id="p.id" />
            <div class="jasa-isi">
              <div class="jasa-judul">
                <h2>{{ p.nama_layanan }}</h2>
                <LencanaStatus :status="p.status" />
              </div>
              <p class="jasa-meta">
                {{ penjahit ? `Pemesan: ${p.nama_pembeli}` : `Penjahit: ${p.nama_penjahit}` }}
                · {{ tanggalWaktu(p.dibuat_pada) }}
              </p>
              <p><strong>Permintaan:</strong> {{ p.catatan_permintaan }}</p>
              <p v-if="p.catatan_ukuran"><strong>Ukuran:</strong> {{ p.catatan_ukuran }}</p>
              <p><strong>Jumlah:</strong> {{ p.jumlah }} barang</p>
              <p>
                <strong>Pengantaran:</strong> {{ PENGANTARAN[p.metode_pengantaran]?.judul }}
                <template v-if="p.metode_pengantaran === 'driver'"><br />Jemput di: {{ p.alamat_jemput }}</template>
                <template v-else-if="!penjahit"><br />Alamat toko: {{ p.alamat_penjahit || 'hubungi penjahit' }}</template>
              </p>
              <p v-if="penjahit || p.no_hp_penjahit" class="jasa-meta">
                Kontak: {{ penjahit ? p.no_hp_pembeli : p.no_hp_penjahit }}
              </p>
            </div>
            <div class="jasa-harga">
              <span>Total</span>
              <strong>{{ rupiah(p.total_harga) }}</strong>
              <template v-if="!['ditolak', 'dibatalkan'].includes(p.status)">
                <LencanaStatus :status="p.status_pembayaran" jenis="bayar" />
                <small>{{ METODE_BAYAR[p.metode_pembayaran] }}</small>
              </template>
            </div>
          </div>

          <LiniPesanan v-if="!['ditolak', 'dibatalkan'].includes(p.status)" :langkah="LANGKAH_JASA" :status="p.status" />

          <div v-if="!FINAL.includes(p.status) || (p.status === 'selesai' && p.status_pembayaran !== 'dibayar' && penjahit)" class="pesanan-aksi">
            <template v-if="penjahit">
              <template v-if="p.status === 'menunggu_konfirmasi'">
                <button type="button" class="tombol tombol-biru tombol-kecil" :disabled="prosesId === p.id" @click="ubahStatus(p, 'diterima')">Terima pesanan</button>
                <button type="button" class="tombol-teks" :disabled="prosesId === p.id" @click="ubahStatus(p, 'ditolak')">Tolak</button>
              </template>
              <button v-else-if="p.status === 'diterima'" type="button" class="tombol tombol-biru tombol-kecil" :disabled="prosesId === p.id" @click="ubahStatus(p, 'dikerjakan')">Mulai kerjakan</button>
              <button v-else-if="p.status === 'dikerjakan'" type="button" class="tombol tombol-biru tombol-kecil" :disabled="prosesId === p.id" @click="ubahStatus(p, 'selesai')">Tandai selesai</button>
              <button v-if="p.status_pembayaran !== 'dibayar' && !['ditolak', 'dibatalkan'].includes(p.status)" type="button" class="tombol tombol-garis tombol-kecil" :disabled="prosesId === p.id" @click="tandaiBayar(p)">Konfirmasi pembayaran diterima</button>
            </template>
            <template v-else>
              <button v-if="p.status_pembayaran !== 'dibayar' && p.metode_pembayaran !== 'cod'" type="button" class="tombol tombol-biru tombol-kecil" :disabled="prosesId === p.id" @click="tandaiBayar(p)">Saya sudah bayar</button>
              <button v-if="['menunggu_konfirmasi', 'diterima'].includes(p.status)" type="button" class="tombol-teks" :disabled="prosesId === p.id" @click="ubahStatus(p, 'dibatalkan')">Batalkan pesanan</button>
            </template>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
