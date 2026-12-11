<script setup>
import { ref, onMounted } from 'vue';
import {
  ambilKeranjangApi,
  ubahJumlahKeranjangApi,
  hapusKeranjangApi,
  checkoutUpcyclingApi,
} from '../api/upcyclingTransaksi';
import { useAuth } from '../composables/useAuth';
import PilihanBayar from './PilihanBayar.vue';

const emit = defineEmits(['checkout-selesai']);

const items = ref([]);
const totalItem = ref(0);
const totalHarga = ref(0);
const loading = ref(false);
const submitting = ref(false);
const pesanError = ref('');
const pesanSukses = ref('');

const { pengguna } = useAuth();
const OPSI_BAYAR = ['qris', 'transfer_bank', 'ewallet', 'cod'];

const formCheckout = ref({
  alamat_pengiriman: pengguna.value?.alamat || '',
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
  <div class="trx-kolom">
    <p v-if="pesanError" class="trx-galat" role="alert">{{ pesanError }}</p>
    <p v-if="pesanSukses" class="trx-sukses" role="status">{{ pesanSukses }}</p>
    <p v-if="loading" role="status">Memuat keranjang...</p>

    <div v-else-if="items.length === 0" class="trx-kosong">
      <img src="/img/produk.svg" alt="" />
      <h2>Keranjang upcycling masih kosong</h2>
      <p>Pilih produk hasil daur ulang dari penjahit favoritmu, lalu masukkan ke keranjang.</p>
      <router-link to="/produk-upcycling" class="tombol tombol-biru">Lihat produk upcycling</router-link>
    </div>

    <form v-else class="trx-tata" @submit.prevent="prosesCheckout">
      <div class="trx-kolom">
        <section class="trx-kartu" aria-labelledby="judul-keranjang-up">
          <h2 id="judul-keranjang-up">{{ items.length }} produk di keranjang</h2>
          <article v-for="item in items" :key="item.id" class="trx-item">
            <div class="trx-foto">
              <img v-if="item.ada_foto" :src="`/api/produk-upcycling/${item.produk_id}/foto`" alt="" @error="(e) => (e.target.style.display = 'none')" />
            </div>
            <div>
              <h3>{{ item.nama_produk }}</h3>
              <span class="trx-chip">{{ item.ukuran }}</span>
              <small>Dibuat oleh {{ item.nama_penjahit }} &middot; {{ formatRupiah(item.harga) }} per buah &middot; stok {{ item.stok }}</small>
              <div class="trx-aksi-item" style="justify-content: flex-start">
                <span class="stepper-jumlah" role="group" :aria-label="`Jumlah ${item.nama_produk}`">
                  <button type="button" aria-label="Kurangi" :disabled="item.jumlah <= 1" @click="gantiJumlah(item, item.jumlah - 1)">&minus;</button>
                  <span>{{ item.jumlah }}</span>
                  <button type="button" aria-label="Tambah" :disabled="item.jumlah >= item.stok" @click="gantiJumlah(item, item.jumlah + 1)">+</button>
                </span>
                <button type="button" class="tombol-teks" @click="hapusItem(item.id)">Hapus</button>
              </div>
            </div>
            <span class="trx-harga">{{ formatRupiah(item.subtotal) }}</span>
          </article>
        </section>

        <section class="trx-kartu" aria-labelledby="judul-kirim-up">
          <h2 id="judul-kirim-up">Pengiriman</h2>
          <label class="trx-medan">
            <span>Alamat pengiriman</span>
            <textarea v-model="formCheckout.alamat_pengiriman" rows="3" required minlength="5" placeholder="Nama jalan, nomor rumah, kelurahan, kota, kode pos"></textarea>
          </label>
          <label class="trx-medan">
            <span>Catatan untuk penjahit (boleh dikosongkan)</span>
            <input v-model="formCheckout.catatan" type="text" maxlength="200" placeholder="Contoh: bungkus sebagai kado" />
          </label>
        </section>

        <section class="trx-kartu" aria-labelledby="judul-bayar-up">
          <h2 id="judul-bayar-up">Pembayaran</h2>
          <PilihanBayar v-model="formCheckout.metode_pembayaran" :opsi="OPSI_BAYAR" />
        </section>
      </div>

      <aside class="trx-nota" aria-labelledby="judul-nota-up">
        <h2 id="judul-nota-up">Ringkasan pesanan</h2>
        <div v-for="item in items" :key="item.id" class="nota-baris">
          <span>{{ item.nama_produk }} &times; {{ item.jumlah }}</span>
          <span>{{ formatRupiah(item.subtotal) }}</span>
        </div>
        <div class="nota-baris"><span>Jumlah barang</span><span>{{ totalItem }}</span></div>
        <div class="nota-total">
          <span>Total bayar</span>
          <strong>{{ formatRupiah(totalHarga) }}</strong>
        </div>
        <p class="nota-catatan">
          {{ formCheckout.metode_pembayaran === 'cod' ? 'Kamu membayar saat barang tiba.' : 'Pembayaran langsung dicatat lunas pada versi demo ini.' }}
          Pesanan dari beberapa penjahit dipecah menjadi pesanan terpisah.
        </p>
        <button type="submit" class="tombol tombol-biru" :disabled="submitting">
          {{ submitting ? 'Memproses...' : 'Buat pesanan' }}
        </button>
      </aside>
    </form>
  </div>
</template>
