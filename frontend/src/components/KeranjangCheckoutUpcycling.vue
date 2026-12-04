<script setup>
import { ref, onMounted } from 'vue';
import {
  ambilKeranjangApi,
  ubahJumlahKeranjangApi,
  hapusKeranjangApi,
  checkoutUpcyclingApi,
} from '../api/upcyclingTransaksi';

const emit = defineEmits(['checkout-selesai']);

const items = ref([]);
const totalItem = ref(0);
const totalHarga = ref(0);
const loading = ref(false);
const submitting = ref(false);
const pesanError = ref('');
const pesanSukses = ref('');

const formCheckout = ref({
  alamat_pengiriman: '',
  metode_pembayaran: 'qris',
  catatan: '',
});

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka || 0));

async function muatKeranjang() {
  loading.value = true;
  pesanError.value = '';
  try {
    const data = await ambilKeranjangApi();
    items.value = data.items || [];
    totalItem.value = data.total_item || 0;
    totalHarga.value = data.total_harga || 0;
  } catch (err) {
    pesanError.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function gantiJumlah(item, jumlahBaru) {
  if (jumlahBaru < 1) return;
  pesanError.value = '';
  try {
    await ubahJumlahKeranjangApi(item.id, jumlahBaru);
    await muatKeranjang();
  } catch (err) {
    pesanError.value = err.message;
  }
}

async function hapusItem(id) {
  pesanError.value = '';
  try {
    await hapusKeranjangApi(id);
    await muatKeranjang();
  } catch (err) {
    pesanError.value = err.message;
  }
}

async function prosesCheckout() {
  pesanError.value = '';
  pesanSukses.value = '';
  submitting.value = true;
  try {
    const res = await checkoutUpcyclingApi(formCheckout.value);
    pesanSukses.value = res.pesan || 'Checkout berhasil!';
    formCheckout.value.catatan = '';
    await muatKeranjang();
    emit('checkout-selesai', res.pesanan);
  } catch (err) {
    pesanError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

onMounted(muatKeranjang);
defineExpose({ muatKeranjang });
</script>

<template>
  <div class="box">
    <h2>Keranjang & Checkout Upcycling</h2>

    <p v-if="pesanError" class="error">{{ pesanError }}</p>
    <p v-if="pesanSukses" class="sukses">{{ pesanSukses }}</p>
    <p v-if="loading">Memuat keranjang...</p>

    <div v-else-if="items.length === 0">
      <p>Keranjang produk upcycling masih kosong.</p>
    </div>

    <div v-else>
      <div v-for="item in items" :key="item.id" class="item-row">
        <div>
          <strong>{{ item.nama_produk }}</strong>
          <div>Penjahit: {{ item.nama_penjahit }} • Stok: {{ item.stok }}</div>
          <div>Harga: {{ formatRupiah(item.harga) }}</div>
        </div>

        <div class="aksi">
          <button
            type="button"
            :disabled="item.jumlah <= 1"
            @click="gantiJumlah(item, item.jumlah - 1)"
          >
            -
          </button>
          <span>{{ item.jumlah }}</span>
          <button
            type="button"
            :disabled="item.jumlah >= item.stok"
            @click="gantiJumlah(item, item.jumlah + 1)"
          >
            +
          </button>
          <button type="button" @click="hapusItem(item.id)">Hapus</button>
        </div>

        <div class="subtotal">{{ formatRupiah(item.subtotal) }}</div>
      </div>

      <div class="ringkasan">
        <div>Total Item: <strong>{{ totalItem }}</strong></div>
        <div>Total Bayar: <strong>{{ formatRupiah(totalHarga) }}</strong></div>
      </div>

      <form @submit.prevent="prosesCheckout" class="form-checkout">
        <label>
          Alamat Pengiriman
          <textarea
            v-model="formCheckout.alamat_pengiriman"
            rows="2"
            required
            placeholder="Masukkan alamat lengkap pengiriman"
          />
        </label>

        <label>
          Metode Pembayaran
          <select v-model="formCheckout.metode_pembayaran">
            <option value="qris">QRIS</option>
            <option value="transfer_bank">Transfer Bank</option>
            <option value="ewallet">E-Wallet</option>
            <option value="cod">COD (Bayar di Tempat)</option>
          </select>
        </label>

        <label>
          Catatan (Opsional)
          <input
            v-model="formCheckout.catatan"
            type="text"
            placeholder="Catatan tambahan untuk penjahit"
          />
        </label>

        <button type="submit" :disabled="submitting">
          {{ submitting ? 'Memproses Checkout...' : 'Bayar & Buat Pesanan' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.box { border: 1px solid #ddd; padding: 16px; border-radius: 8px; }
.item-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #eee; }
.aksi { display: flex; align-items: center; gap: 6px; }
.ringkasan { display: flex; justify-content: space-between; margin: 14px 0; font-size: 1.05rem; }
.form-checkout { display: flex; flex-direction: column; gap: 10px; }
.form-checkout label { display: flex; flex-direction: column; gap: 4px; }
.error { color: #b91c1c; }
.sukses { color: #15803d; }
</style>