<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';
import PilihanBayar from '../components/PilihanBayar.vue';

const route = useRoute();
const router = useRouter();

const beliLangsungId = computed(() => {
  const raw = route.query.pakaianId ?? route.query.pakaian_id;
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
});

const items = ref([]);
const loading = ref(true);
const submitting = ref(false);
const errorMsg = ref('');

const { pengguna } = useAuth();
const alamatPengiriman = ref(pengguna.value?.alamat || '');
const metodePembayaran = ref('transfer_bank');
const OPSI_BAYAR = ['transfer_bank', 'qris', 'e_wallet', 'cod'];
const catatan = ref('');

const totalHarga = computed(() =>
  items.value.reduce((acc, item) => acc + Number(item.harga || 0), 0),
);

async function muatDataCheckout() {
  loading.value = true;
  errorMsg.value = '';
  try {
    if (beliLangsungId.value) {
      const data = await api(`/pakaian-rusak/${beliLangsungId.value}`);
      const produk = data.pakaian || data.data || data;
      items.value = produk
        ? [
            {
              pakaian_id: produk.id,
              nama: produk.nama,
              harga: produk.harga,
              kerusakan: produk.kerusakan,
              ukuran: produk.ukuran,
              nama_pemilik: produk.nama_pemilik || produk.pemilik_nama || '-',
            },
          ]
        : [];
    } else {
      const data = await api('/transaksi-pakaian/keranjang');
      items.value = Array.isArray(data.items) ? data.items : [];
    }
  } catch (err) {
    errorMsg.value = err.message || 'Terjadi kesalahan saat menyiapkan checkout';
  } finally {
    loading.value = false;
  }
}

async function prosesPembayaran() {
  errorMsg.value = '';

  if (alamatPengiriman.value.trim().length < 5) {
    errorMsg.value = 'Alamat pengiriman minimal 5 karakter.';
    return;
  }
  if (items.value.length === 0) {
    errorMsg.value = 'Tidak ada pakaian rusak yang diproses.';
    return;
  }

  submitting.value = true;
  try {
    const endpoint = beliLangsungId.value
      ? '/transaksi-pakaian/beli-langsung'
      : '/transaksi-pakaian/checkout';

    const payload = beliLangsungId.value
      ? {
          pakaian_id: beliLangsungId.value,
          alamat_pengiriman: alamatPengiriman.value.trim(),
          metode_pembayaran: metodePembayaran.value,
          catatan: catatan.value.trim() || null,
        }
      : {
          pakaian_ids: items.value.map((item) => item.pakaian_id),
          alamat_pengiriman: alamatPengiriman.value.trim(),
          metode_pembayaran: metodePembayaran.value,
          catatan: catatan.value.trim() || null,
        };

    await api(endpoint, {
      method: 'POST',
      body: payload,
    });

    router.push('/pesanan-pakaian');
  } catch (err) {
    errorMsg.value = err.message || 'Gagal menyelesaikan pesanan';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  muatDataCheckout();
});
</script>

<template>
  <div>
    <KepalaTransaksi
      judul="Checkout"
      :deskripsi="beliLangsungId ? 'Beli langsung satu pakaian rusak sebagai bahan upcycling.' : 'Lengkapi alamat dan metode pembayaran untuk pakaian di keranjangmu.'"
      :langkah="1"
    >
      <router-link v-if="!beliLangsungId" to="/keranjang-pakaian" class="tombol tombol-terang">Kembali ke keranjang</router-link>
      <router-link v-else to="/pakaian-rusak" class="tombol tombol-terang">Kembali ke katalog</router-link>
    </KepalaTransaksi>

    <section class="wadah trx-halaman">
      <p v-if="loading" role="status">Menyiapkan checkout...</p>

      <div v-else-if="items.length === 0" class="trx-kosong">
        <img src="/img/pakaian-rusak.svg" alt="" />
        <h2>Belum ada yang di-checkout</h2>
        <p>{{ errorMsg || 'Pilih pakaian rusak dulu, lalu masukkan ke keranjang atau beli langsung.' }}</p>
        <router-link to="/pakaian-rusak" class="tombol tombol-biru">Lihat katalog pakaian rusak</router-link>
      </div>

      <form v-else class="trx-tata" @submit.prevent="prosesPembayaran">
        <div class="trx-kolom">
          <p v-if="errorMsg" class="trx-galat" role="alert">{{ errorMsg }}</p>

          <section class="trx-kartu" aria-labelledby="judul-barang">
            <h2 id="judul-barang">Pakaian yang dibeli</h2>
            <article v-for="item in items" :key="item.pakaian_id" class="trx-item">
              <div class="trx-foto">
                <img :src="`/api/pakaian-rusak/${item.pakaian_id}/foto`" alt="" @error="(e) => (e.target.style.display = 'none')" />
              </div>
              <div>
                <h3>{{ item.nama }}</h3>
                <span class="trx-chip">Ukuran {{ item.ukuran || '-' }}</span>
                <span class="trx-chip">{{ item.kerusakan || 'Rusak' }}</span>
                <small>Dijual oleh {{ item.nama_pemilik || item.pemilik_nama || '-' }}</small>
              </div>
              <span class="trx-harga">{{ rupiah(item.harga) }}</span>
            </article>
          </section>

          <section class="trx-kartu" aria-labelledby="judul-kirim">
            <h2 id="judul-kirim">Pengiriman</h2>
            <label class="trx-medan">
              <span>Alamat pengiriman</span>
              <textarea v-model="alamatPengiriman" rows="3" required minlength="5" placeholder="Nama jalan, nomor rumah, kelurahan, kota, kode pos"></textarea>
              <small>Alamat ini dikirim ke pemilik pakaian. Kamu bisa menyimpannya di profil agar terisi otomatis.</small>
            </label>
            <label class="trx-medan">
              <span>Catatan untuk penjual (boleh dikosongkan)</span>
              <input v-model="catatan" type="text" maxlength="200" placeholder="Contoh: hubungi saya sebelum paket dikirim" />
            </label>
          </section>

          <section class="trx-kartu" aria-labelledby="judul-bayar">
            <h2 id="judul-bayar">Pembayaran</h2>
            <PilihanBayar v-model="metodePembayaran" :opsi="OPSI_BAYAR" />
          </section>
        </div>

        <aside class="trx-nota" aria-labelledby="judul-nota">
          <h2 id="judul-nota">Ringkasan pesanan</h2>
          <div v-for="item in items" :key="item.pakaian_id" class="nota-baris">
            <span>{{ item.nama }}</span>
            <span>{{ rupiah(item.harga) }}</span>
          </div>
          <div class="nota-baris"><span>Jumlah pakaian</span><span>{{ items.length }}</span></div>
          <div class="nota-total">
            <span>Total bayar</span>
            <strong>{{ rupiah(totalHarga) }}</strong>
          </div>
          <p class="nota-catatan">
            {{ metodePembayaran === 'cod' ? 'Kamu membayar saat pakaian tiba.' : 'Pembayaran langsung dicatat lunas pada versi demo ini.' }}
          </p>
          <button type="submit" class="tombol tombol-biru" :disabled="submitting">
            {{ submitting ? 'Memproses...' : 'Buat pesanan' }}
          </button>
        </aside>
      </form>
    </section>
  </div>
</template>
