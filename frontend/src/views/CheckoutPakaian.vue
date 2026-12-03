<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';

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

const alamatPengiriman = ref('');
const metodePembayaran = ref('transfer_bank');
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
  <section class="checkout-page">
    <header class="page-header">
      <div>
        <h1>Checkout Pakaian Rusak</h1>
        <p>
          {{
            beliLangsungId
              ? 'Konfirmasi pembelian langsung pakaian rusak.'
              : 'Lengkapi detail pengiriman dan pembayaran untuk item keranjang.'
          }}
        </p>
      </div>
      <router-link to="/keranjang-pakaian" class="btn-secondary">
        Kembali ke Keranjang
      </router-link>
    </header>

    <div v-if="loading" class="state-box">Menyiapkan data checkout...</div>

    <div v-else-if="items.length === 0" class="state-box">
      <p>{{ errorMsg || 'Tidak ada item pakaian rusak untuk di-checkout.' }}</p>
      <router-link to="/pakaian-rusak" class="btn-primary">
        Lihat Katalog Pakaian Rusak
      </router-link>
    </div>

    <div v-else class="checkout-grid">
      <form class="form-card" @submit.prevent="prosesPembayaran">
        <h2>Informasi Pengiriman & Pembayaran</h2>

        <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

        <div class="form-group">
          <label for="alamat">Alamat Pengiriman *</label>
          <textarea
            id="alamat"
            v-model="alamatPengiriman"
            rows="3"
            placeholder="Masukkan alamat lengkap tujuan pengiriman pakaian rusak"
            required
          ></textarea>
        </div>

        <div class="form-group">
          <label for="metode">Metode Pembayaran *</label>
          <select id="metode" v-model="metodePembayaran" required>
            <option value="transfer_bank">Transfer Bank</option>
            <option value="e_wallet">E-Wallet</option>
            <option value="qris">QRIS</option>
            <option value="cod">COD (Bayar di Tempat)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="catatan">Catatan Tambahan (Opsional)</label>
          <input
            id="catatan"
            v-model="catatan"
            type="text"
            placeholder="Contoh: hubungi sebelum paket tiba"
          />
        </div>

        <button type="submit" class="btn-primary full" :disabled="submitting">
          {{
            submitting
              ? 'Memproses Pembayaran...'
              : `Konfirmasi & Bayar (${rupiah(totalHarga)})`
          }}
        </button>
      </form>

      <aside class="ringkasan-card">
        <h2>Daftar Item ({{ items.length }})</h2>
        <ul class="item-ringkasan">
          <li
            v-for="item in items"
            :key="item.pakaian_id"
            class="item-row"
          >
            <div>
              <strong>{{ item.nama }}</strong>
              <small>{{ item.kerusakan || 'Kerusakan' }} • {{ item.ukuran || '-' }}</small>
            </div>
            <span>{{ rupiah(item.harga) }}</span>
          </li>
        </ul>

        <div class="total-row">
          <span>Total Pembayaran</span>
          <strong>{{ rupiah(totalHarga) }}</strong>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.checkout-page {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 24px;
  align-items: start;
}

@media (max-width: 840px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}

.form-card,
.ringkasan-card,
.state-box {
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.form-card h2,
.ringkasan-card h2 {
  margin: 0 0 16px;
  font-size: 1.15rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
}

.form-group input,
.form-group textarea,
.form-group select {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
}

.alert-error {
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  font-size: 0.9rem;
}

.item-ringkasan {
  list-style: none;
  margin: 0 0 14px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.9rem;
}

.item-row small {
  display: block;
  color: #64748b;
}

.total-row {
  display: flex;
  justify-content: space-between;
  font-size: 1.05rem;
  padding-top: 4px;
}

.state-box {
  text-align: center;
  padding: 32px 20px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 0.9rem;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
}

.btn-primary {
  background: #0f172a;
  color: #fff;
}

.btn-primary.full {
  width: 100%;
}

.btn-secondary {
  background: #fff;
  color: #0f172a;
  border-color: #cbd5e1;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>