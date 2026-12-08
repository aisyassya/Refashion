<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import KeranjangCheckoutUpcycling from '../components/KeranjangCheckoutUpcycling.vue';
import KelolaStokUpcycling from '../components/KelolaStokUpcycling.vue';
import DaftarPesananPenjualanUpcycling from '../components/DaftarPesananPenjualanUpcycling.vue';

const { pengguna } = useAuth();
const penjahit = computed(() => pengguna.value?.peran === 'penjahit');

const produkSaya = ref([]);
const kunciDaftar = ref(0);

async function muatProdukSaya() {
  if (!penjahit.value) return;
  try {
    const data = await api('/produk-upcycling/saya');
    produkSaya.value = Array.isArray(data.produk) ? data.produk : [];
  } catch {
    produkSaya.value = [];
  }
}

// Setelah checkout atau perubahan stok, muat ulang daftar di sebelahnya
function segarkan() {
  kunciDaftar.value += 1;
  muatProdukSaya();
}

onMounted(muatProdukSaya);
</script>

<template>
  <section class="wadah halaman transaksi-upcycling">
    <header class="kepala">
      <div>
        <h1>{{ penjahit ? 'Penjualan Produk Upcycling' : 'Keranjang & Pesanan Upcycling' }}</h1>
        <p class="pengantar">
          {{
            penjahit
              ? 'Atur stok produkmu dan kelola pesanan yang masuk.'
              : 'Periksa keranjang, checkout, lalu pantau status pesananmu.'
          }}
        </p>
      </div>
      <RouterLink to="/produk-upcycling" class="tombol tombol-garis">Kembali ke Marketplace</RouterLink>
    </header>

    <template v-if="penjahit">
      <KelolaStokUpcycling :produk-list="produkSaya" @stok-diperbarui="segarkan" />
      <DaftarPesananPenjualanUpcycling :key="kunciDaftar" mode="penjahit" @status-diperbarui="segarkan" />
    </template>

    <template v-else>
      <KeranjangCheckoutUpcycling @checkout-selesai="segarkan" />
      <DaftarPesananPenjualanUpcycling :key="kunciDaftar" mode="pembeli" @status-diperbarui="segarkan" />
    </template>
  </section>
</template>

<style scoped>
.kepala {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}
.transaksi-upcycling > :deep(.box) {
  margin-bottom: 1.25rem;
}
</style>
