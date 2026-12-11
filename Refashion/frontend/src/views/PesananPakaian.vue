<script setup>
import { onMounted, ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { LANGKAH_PAKAIAN, METODE_BAYAR, rupiah, tanggalWaktu } from '../lib/format';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';
import LencanaStatus from '../components/LencanaStatus.vue';
import LiniPesanan from '../components/LiniPesanan.vue';

const { pengguna } = useAuth();

const pesananList = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const updatingId = ref(null);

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
  <div>
    <KepalaTransaksi
      judul="Pesanan pakaian rusak"
      deskripsi="Pantau pesanan yang kamu beli dan pesanan masuk untuk pakaianmu."
      :langkah="pengguna?.peran === 'penjahit' ? 2 : null"
    >
      <router-link to="/pakaian-rusak" class="tombol tombol-terang">Katalog pakaian rusak</router-link>
    </KepalaTransaksi>

    <section class="wadah trx-halaman">
      <p v-if="errorMsg" class="trx-galat" role="alert">{{ errorMsg }}</p>
      <p v-if="loading" role="status">Memuat pesanan...</p>

      <div v-else-if="pesananList.length === 0" class="trx-kosong">
        <img src="/img/pakaian-rusak.svg" alt="" />
        <h2>Belum ada pesanan</h2>
        <p>Pesanan pakaian rusak akan muncul di sini, baik yang kamu beli maupun yang masuk untuk pakaianmu.</p>
        <router-link to="/pakaian-rusak" class="tombol tombol-biru">Jelajahi pakaian rusak</router-link>
      </div>

      <ul v-else class="trx-daftar">
        <li v-for="pesanan in pesananList" :key="pesanan.id">
          <article class="pesanan">
            <header class="pesanan-kepala">
              <strong>{{ pesanan.kode_pesanan }}</strong>
              <LencanaStatus :status="pesanan.status_pesanan" />
            </header>

            <div class="pesanan-badan">
              <h3>{{ pesanan.nama_pakaian || `Pakaian #${pesanan.pakaian_id}` }}</h3>
              <p class="pesanan-sub">
                {{ isPemilik(pesanan) ? 'Pesanan masuk untuk pakaianmu' : 'Pakaian yang kamu beli' }}
                &middot; {{ tanggalWaktu(pesanan.dibuat_pada) }}
              </p>

              <p v-if="pesanan.status_pesanan === 'dibatalkan'" class="pesanan-batal-info">
                Pesanan dibatalkan. Pakaian ini kembali tersedia di katalog.
              </p>
              <LiniPesanan v-else :langkah="LANGKAH_PAKAIAN" :status="pesanan.status_pesanan" />

              <dl class="pesanan-rincian">
                <div>
                  <dt>{{ isPemilik(pesanan) ? 'Pembeli (penjahit)' : 'Penjual' }}</dt>
                  <dd>{{ (isPemilik(pesanan) ? pesanan.nama_penjahit : pesanan.nama_pemilik) || '-' }}</dd>
                </div>
                <div>
                  <dt>Pembayaran</dt>
                  <dd>
                    {{ METODE_BAYAR[pesanan.metode_pembayaran] || pesanan.metode_pembayaran || '-' }}
                    <LencanaStatus :status="pesanan.status_pembayaran || 'dibayar'" jenis="bayar" />
                  </dd>
                </div>
                <div>
                  <dt>Alamat pengiriman</dt>
                  <dd>{{ pesanan.alamat_pengiriman }}</dd>
                </div>
              </dl>

              <p v-if="pesanan.catatan" class="pesanan-catatan"><strong>Catatan:</strong> {{ pesanan.catatan }}</p>

              <div class="pesanan-total">
                <span>Total</span>
                <strong>{{ rupiah(pesanan.harga) }}</strong>
              </div>

              <div class="pesanan-aksi">
                <button v-if="isPemilik(pesanan) && pesanan.status_pesanan === 'menunggu_konfirmasi'" type="button" class="tombol tombol-biru tombol-kecil" :disabled="updatingId === pesanan.id" @click="ubahStatus(pesanan.id, 'diproses')">
                  Proses pesanan
                </button>
                <button v-if="isPemilik(pesanan) && pesanan.status_pesanan === 'diproses'" type="button" class="tombol tombol-biru tombol-kecil" :disabled="updatingId === pesanan.id" @click="ubahStatus(pesanan.id, 'dikirim')">
                  Tandai sudah dikirim
                </button>
                <button v-if="isPenjahitPembeli(pesanan) && pesanan.status_pesanan === 'dikirim'" type="button" class="tombol tombol-kuning tombol-kecil" :disabled="updatingId === pesanan.id" @click="ubahStatus(pesanan.id, 'selesai')">
                  Pesanan sudah kuterima
                </button>
                <button v-if="(isPemilik(pesanan) || isPenjahitPembeli(pesanan)) && ['menunggu_konfirmasi', 'diproses'].includes(pesanan.status_pesanan)" type="button" class="tombol tombol-garis tombol-kecil" :disabled="updatingId === pesanan.id" @click="ubahStatus(pesanan.id, 'dibatalkan')">
                  Batalkan pesanan
                </button>
              </div>
            </div>
          </article>
        </li>
      </ul>
    </section>
  </div>
</template>
