<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';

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
  <div>
    <KepalaTransaksi
      judul="Keranjang pakaian rusak"
      deskripsi="Periksa pakaian pilihanmu sebelum lanjut ke checkout."
      :langkah="0"
    >
      <router-link to="/pakaian-rusak" class="tombol tombol-terang">Tambah pakaian lain</router-link>
    </KepalaTransaksi>

    <section class="wadah trx-halaman">
      <p v-if="loading" role="status">Memuat keranjang...</p>

      <div v-else-if="errorMsg" class="trx-kosong">
        <h2>Keranjang belum bisa dibuka</h2>
        <p>{{ errorMsg }}</p>
        <button type="button" class="tombol tombol-biru" @click="muatKeranjang">Coba lagi</button>
      </div>

      <div v-else-if="items.length === 0" class="trx-kosong">
        <img src="/img/pakaian-rusak.svg" alt="" />
        <h2>Keranjangmu masih kosong</h2>
        <p>Cari pakaian rusak yang cocok jadi bahan upcycling, lalu masukkan ke sini.</p>
        <router-link to="/pakaian-rusak" class="tombol tombol-biru">Jelajahi pakaian rusak</router-link>
      </div>

      <div v-else class="trx-tata">
        <section class="trx-kartu" aria-labelledby="judul-isi">
          <h2 id="judul-isi">{{ items.length }} pakaian di keranjang</h2>
          <article v-for="item in items" :key="item.id ?? item.pakaian_id" class="trx-item">
            <div class="trx-foto">
              <img :src="`/api/pakaian-rusak/${item.pakaian_id}/foto`" alt="" @error="(e) => (e.target.style.display = 'none')" />
            </div>
            <div>
              <h3>{{ item.nama }}</h3>
              <span class="trx-chip">Ukuran {{ item.ukuran || '-' }}</span>
              <span class="trx-chip">{{ item.kerusakan || 'Rusak' }}</span>
              <small>Dijual oleh {{ item.nama_pemilik || item.pemilik_nama || '-' }}</small>
              <div class="trx-aksi-item" style="justify-content: flex-start">
                <router-link :to="`/pakaian-rusak/${item.pakaian_id}`" class="tombol-teks">Lihat detail</router-link>
                <button type="button" class="tombol-teks" :disabled="removingId === item.pakaian_id" @click="hapusItem(item.pakaian_id)">
                  {{ removingId === item.pakaian_id ? 'Menghapus...' : 'Hapus' }}
                </button>
              </div>
            </div>
            <span class="trx-harga">{{ rupiah(item.harga) }}</span>
          </article>
        </section>

        <aside class="trx-nota" aria-labelledby="judul-nota">
          <h2 id="judul-nota">Ringkasan</h2>
          <div class="nota-baris"><span>Jumlah pakaian</span><span>{{ items.length }}</span></div>
          <div class="nota-total">
            <span>Total</span>
            <strong>{{ rupiah(totalHarga) }}</strong>
          </div>
          <p class="nota-catatan">Ongkos kirim disepakati langsung dengan penjual.</p>
          <button type="button" class="tombol tombol-biru" @click="lanjutCheckout">Lanjut ke checkout</button>
        </aside>
      </div>
    </section>
  </div>
</template>
