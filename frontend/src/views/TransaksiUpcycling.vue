<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';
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
  <div>
    <KepalaTransaksi
      :judul="penjahit ? 'Penjualan produk upcycling' : 'Keranjang dan pesanan upcycling'"
      :deskripsi="penjahit ? 'Atur stok produkmu dan kelola pesanan yang masuk.' : 'Periksa keranjang, checkout, lalu pantau status pesananmu.'"
    >
      <router-link to="/produk-upcycling" class="tombol tombol-terang">Kembali ke marketplace</router-link>
    </KepalaTransaksi>

    <div class="wadah trx-halaman trx-kolom">
      <template v-if="penjahit">
        <KelolaStokUpcycling :produk-list="produkSaya" @stok-diperbarui="segarkan" />
        <DaftarPesananPenjualanUpcycling :key="kunciDaftar" mode="penjahit" @status-diperbarui="segarkan" />
      </template>

      <template v-else>
        <KeranjangCheckoutUpcycling @checkout-selesai="segarkan" />
        <DaftarPesananPenjualanUpcycling :key="kunciDaftar" mode="pembeli" @status-diperbarui="segarkan" />
      </template>
    </div>
  </div>
</template>
