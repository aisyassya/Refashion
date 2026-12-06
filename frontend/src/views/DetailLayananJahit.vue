
<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';

const route = useRoute();
const { pengguna } = useAuth();

const layanan = ref(null);
const loading = ref(true);
const errorMsg = ref('');

const jumlah = ref(1);
const catatanPermintaan = ref('');
const catatanUkuran = ref('');
const submitting = ref(false);
const suksesMsg = ref('');
const formError = ref('');

const estimasiTotal = computed(() => {
  if (!layanan.value) return 0;

  const qty = Math.max(1, Number(jumlah.value) || 1);
  return Number(layanan.value.harga_mulai || 0) * qty;
});

async function muatDetail() {
  loading.value = true;
  errorMsg.value = '';

  try {
    const data = await api(`/layanan-jahit/${route.params.id}`);
    layanan.value = data.layanan || null;
  } catch (err) {
    errorMsg.value =
      err.message || 'Gagal memuat detail layanan jahit';
  } finally {
    loading.value = false;
  }
}

async function kirimPesananJasa() {
  suksesMsg.value = '';
  formError.value = '';

  if (!pengguna.value) {
    formError.value =
      'Silakan masuk terlebih dahulu untuk memesan layanan jahit.';
    return;
  }

  if (!layanan.value) {
    formError.value = 'Data layanan jahit belum tersedia.';
    return;
  }

  if (pengguna.value.peran === 'penjahit') {
    formError.value = 'Akun penjahit tidak dapat memesan layanan jahit.';
    return;
  }

  if (catatanPermintaan.value.trim().length < 5) {
    formError.value = 'Catatan permintaan minimal 5 karakter.';
    return;
  }

  submitting.value = true;

  try {
    const res = await api('/pesanan-jasa', {
      method: 'POST',
      body: {
        layanan_id: layanan.value.id,
        jumlah: Math.max(1, Number(jumlah.value) || 1),
        catatan_permintaan: catatanPermintaan.value.trim(),
        catatan_ukuran: catatanUkuran.value.trim() || null,
      },
    });

    suksesMsg.value = res.pesan || 'Pesanan jasa berhasil dikirim';

    jumlah.value = 1;
    catatanPermintaan.value = '';
    catatanUkuran.value = '';
  } catch (err) {
    formError.value =
      err.message || 'Gagal mengirim pesanan jasa';
  } finally {
    submitting.value = false;
  }
}

onMounted(muatDetail);
watch(() => route.params.id, muatDetail);
</script>

<template>
  <section class="detail-layanan-page">
    <router-link
      to="/layanan-jahit"
      class="back-link"
    >
      &larr; Kembali ke Daftar Layanan Jahit
    </router-link>

    <div v-if="loading" class="state-box">
      Memuat detail layanan jahit...
    </div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="layanan" class="detail-card">
      <div class="top-meta">
        <span class="kategori-tag">
          {{ layanan.kategori }}
        </span>

        <span class="status-tag">
          {{ layanan.status }}
        </span>
      </div>

      <h1>{{ layanan.nama_layanan }}</h1>

      <p class="harga">
        Harga Mulai:
        <strong>{{ rupiah(layanan.harga_mulai) }}</strong>
      </p>

      <p class="info">
        <strong>Estimasi Pengerjaan:</strong>
        {{ layanan.estimasi_hari }} hari
      </p>

      <p class="deskripsi">
        {{ layanan.deskripsi }}
      </p>

      <div class="penjahit-box">
        <h2>Informasi Penjahit</h2>

        <p>
          <strong>Nama:</strong>
          {{ layanan.nama_penjahit }}
        </p>

        <p>
          <strong>Lokasi / Alamat:</strong>
          {{ layanan.alamat_penjahit || 'Belum dicantumkan' }}
        </p>

        <p>
          <strong>No. HP:</strong>
          {{ layanan.no_hp_penjahit || 'Belum dicantumkan' }}
        </p>

        <router-link
          :to="`/penjahit/${layanan.penjahit_id}`"
          class="btn-secondary"
        >
          Lihat Profil &amp; Produk Penjahit
        </router-link>
      </div>

      <div class="form-box">
        <h2>Form Pemesanan Jasa</h2>

        <form
          v-if="pengguna?.peran !== 'penjahit'"
          class="pesanan-form"
          @submit.prevent="kirimPesananJasa"
        >
          <div class="field">
            <label for="jumlah-jasa">
              Jumlah Item / Pakaian
            </label>

            <input
              id="jumlah-jasa"
              v-model.number="jumlah"
              type="number"
              min="1"
              max="100"
              required
            />
          </div>

          <div class="field">
            <label for="catatan-ukuran">
              Catatan Ukuran (Opsional)
            </label>

            <input
              id="catatan-ukuran"
              v-model="catatanUkuran"
              type="text"
              placeholder="Contoh: lingkar pinggang 76 cm, panjang celana 92 cm"
            />
          </div>

          <div class="field">
            <label for="catatan-permintaan">
              Catatan Permintaan / Detail Pengerjaan
            </label>

            <textarea
              id="catatan-permintaan"
              v-model="catatanPermintaan"
              rows="4"
              placeholder="Jelaskan kondisi pakaian atau detail jahitan yang diinginkan (min. 5 karakter)"
              required
            />
          </div>

          <p class="estimasi-total">
            Estimasi Biaya Awal:
            <strong>{{ rupiah(estimasiTotal) }}</strong>
          </p>

          <button
            type="submit"
            class="btn-primary"
            :disabled="submitting"
          >
            {{
              submitting
                ? 'Mengirim Pesanan...'
                : 'Kirim Pesanan Jasa'
            }}
          </button>

          <p v-if="suksesMsg" class="sukses-msg">
            {{ suksesMsg }}
          </p>

          <p v-if="formError" class="error-msg">
            {{ formError }}
          </p>
        </form>

        <p v-else class="note-muted">
          Masuk menggunakan akun pembeli untuk mengirimkan pemesanan layanan jahit.
        </p>
      </div>
    </div>

    <div v-else class="state-box">
      Layanan jahit tidak ditemukan.
    </div>
  </section>
</template>

<style scoped>
.detail-layanan-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 24px 16px;
}

.back-link {
  display: inline-block;
  margin-bottom: 16px;
  text-decoration: none;
  color: #334155;
}

.detail-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
  background: #fff;
}

.top-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 0.8rem;
}

.kategori-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}

.status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  text-transform: capitalize;
}

.detail-card h1 {
  margin: 0 0 8px;
  font-size: 1.5rem;
}

.harga,
.info {
  margin: 6px 0;
  color: #334155;
}

.deskripsi {
  margin: 14px 0 20px;
  line-height: 1.6;
  color: #1e293b;
}

.penjahit-box,
.form-box {
  border-top: 1px solid #e2e8f0;
  padding-top: 16px;
  margin-top: 16px;
}

.penjahit-box h2,
.form-box h2 {
  margin: 0 0 10px;
  font-size: 1.1rem;
}

.penjahit-box p {
  margin: 4px 0;
  color: #475569;
}

.pesanan-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
}

.field input,
.field textarea {
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-family: inherit;
}

.estimasi-total {
  margin: 2px 0;
  color: #0f172a;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 14px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-primary {
  background: #0f172a;
  color: #fff;
  border: none;
  align-self: flex-start;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  margin-top: 12px;
  background: #fff;
  color: #0f172a;
  border: 1px solid #cbd5e1;
}

.sukses-msg {
  margin: 0;
  color: #047857;
  font-size: 0.9rem;
}

.error-msg {
  margin: 0;
  color: #b91c1c;
  font-size: 0.9rem;
}

.note-muted {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.state-box {
  padding: 28px 16px;
  text-align: center;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.state-box.error {
  border-color: #fecaca;
  color: #b91c1c;
}
</style>
