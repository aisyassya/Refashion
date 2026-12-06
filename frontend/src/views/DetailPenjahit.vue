<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';

const route = useRoute();
const { pengguna } = useAuth();

const penjahit = ref(null);
const produkList = ref([]);
const portofolioList = ref([]);
const loading = ref(true);
const errorMsg = ref('');

const judulPorto = ref('');
const kategoriPorto = ref('upcycling');
const tahunPorto = ref('');
const fotoUrlPorto = ref('');
const deskripsiPorto = ref('');
const submittingPorto = ref(false);
const portoMsg = ref('');
const portoError = ref('');

const adalahPemilik = computed(() => {
  if (!pengguna.value || !penjahit.value) return false;
  return pengguna.value.peran === 'penjahit' && Number(pengguna.value.id) === Number(penjahit.value.id);
});

async function muatDetailPenjahit() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const id = route.params.id;
    const [detailData, portoData] = await Promise.all([
      api(`/penjahit/${id}`),
      api(`/portofolio-penjahit/penjahit/${id}`).catch(() => ({ portofolio: [] })),
    ]);
    penjahit.value = detailData.penjahit || null;
    produkList.value = Array.isArray(detailData.produk) ? detailData.produk : [];
    portofolioList.value = Array.isArray(portoData.portofolio) ? portoData.portofolio : [];
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat detail penjahit';
  } finally {
    loading.value = false;
  }
}

async function tambahPortofolio() {
  portoMsg.value = '';
  portoError.value = '';
  submittingPorto.value = true;
  try {
    const payload = {
      judul: judulPorto.value,
      kategori: kategoriPorto.value,
      deskripsi: deskripsiPorto.value,
      foto_url: fotoUrlPorto.value || null,
      tahun_karya: tahunPorto.value ? Number(tahunPorto.value) : null,
    };
    const res = await api('/portofolio-penjahit', {
      method: 'POST',
      body: payload,
    });
    if (res.portofolio) {
      portofolioList.value = [res.portofolio, ...portofolioList.value];
    }
    judulPorto.value = '';
    kategoriPorto.value = 'upcycling';
    tahunPorto.value = '';
    fotoUrlPorto.value = '';
    deskripsiPorto.value = '';
    portoMsg.value = res.pesan || 'Portofolio berhasil ditambahkan';
  } catch (err) {
    portoError.value = err.message || 'Gagal menambah portofolio';
  } finally {
    submittingPorto.value = false;
  }
}

async function hapusPortofolio(portoId) {
  portoMsg.value = '';
  portoError.value = '';
  try {
    await api(`/portofolio-penjahit/${portoId}`, { method: 'DELETE' });
    portofolioList.value = portofolioList.value.filter((item) => item.id !== portoId);
    portoMsg.value = 'Portofolio berhasil dihapus';
  } catch (err) {
    portoError.value = err.message || 'Gagal menghapus portofolio';
  }
}

onMounted(muatDetailPenjahit);
watch(() => route.params.id, muatDetailPenjahit);
</script>

<template>
  <section class="detail-penjahit-page">
    <router-link to="/penjahit" class="back-link">&larr; Kembali ke Daftar Penjahit</router-link>

    <div v-if="loading" class="state-box">Memuat profil penjahit...</div>

    <div v-else-if="errorMsg" class="state-box error">
      <p>{{ errorMsg }}</p>
    </div>

    <template v-else-if="penjahit">
      <div class="profil-card">
        <h1>{{ penjahit.nama }}</h1>
        <p class="meta">Lokasi: {{ penjahit.alamat || 'Belum dicantumkan' }}</p>
        <p class="meta">Kontak: {{ penjahit.no_hp || 'Belum dicantumkan' }}</p>
        <p class="meta">Total Produk Upcycling Aktif: {{ produkList.length }}</p>
      </div>

      <div class="section-block">
        <h2>Portofolio Karya Penjahit</h2>

        <form v-if="adalahPemilik" class="porto-form" @submit.prevent="tambahPortofolio">
          <h3>Tambah Karya Portofolio</h3>
          <div class="form-row">
            <input v-model="judulPorto" type="text" placeholder="Judul karya (min. 3 karakter)" required />
            <select v-model="kategoriPorto">
              <option value="upcycling">Upcycling</option>
              <option value="kustom">Kustom</option>
              <option value="perbaikan">Perbaikan</option>
              <option value="lainnya">Lainnya</option>
            </select>
            <input v-model="tahunPorto" type="number" min="1900" max="2100" placeholder="Tahun (opsional)" />
          </div>
          <input v-model="fotoUrlPorto" type="text" placeholder="URL Foto karya (opsional, http(s):// atau /...)" />
          <textarea
            v-model="deskripsiPorto"
            rows="3"
            placeholder="Deskripsi karya, bahan yang digunakan, atau proses jahit (min. 5 karakter)"
            required
          />
          <button type="submit" class="btn-primary" :disabled="submittingPorto">
            {{ submittingPorto ? 'Menyimpan...' : 'Simpan Portofolio' }}
          </button>
          <p v-if="portoMsg" class="info-msg">{{ portoMsg }}</p>
          <p v-if="portoError" class="err-msg">{{ portoError }}</p>
        </form>

        <div v-if="portofolioList.length === 0" class="state-box">
          Belum ada portofolio karya yang ditampilkan untuk penjahit ini.
        </div>

        <div v-else class="porto-grid">
          <article v-for="porto in portofolioList" :key="porto.id" class="porto-card">
            <img v-if="porto.foto_url" :src="porto.foto_url" :alt="porto.judul" class="porto-img" />
            <div class="porto-top">
              <span class="tag">{{ porto.kategori }}</span>
              <span v-if="porto.tahun_karya" class="tahun">{{ porto.tahun_karya }}</span>
            </div>
            <h3>{{ porto.judul }}</h3>
            <p class="porto-desc">{{ porto.deskripsi }}</p>
            <button
              v-if="adalahPemilik"
              type="button"
              class="btn-hapus"
              @click="hapusPortofolio(porto.id)"
            >
              Hapus
            </button>
          </article>
        </div>
      </div>

      <div class="section-block">
        <h2>Produk Upcycling Penjahit</h2>

        <div v-if="produkList.length === 0" class="state-box">
          Penjahit ini belum memiliki produk upcycling aktif.
        </div>

        <div v-else class="produk-grid">
          <article v-for="item in produkList" :key="item.id" class="produk-card">
            <h3>{{ item.judul }}</h3>
            <p class="harga">{{ rupiah(item.harga) }}</p>
            <p class="stok">Stok: {{ item.stok }}</p>
            <router-link :to="`/produk-upcycling/${item.id}`" class="btn-secondary">
              Lihat Produk
            </router-link>
          </article>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.detail-penjahit-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px 16px;
}

.back-link {
  display: inline-block;
  margin-bottom: 16px;
  text-decoration: none;
  color: #334155;
}

.profil-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
  background: #fff;
  margin-bottom: 24px;
}

.profil-card h1 {
  margin: 0 0 8px;
}

.meta {
  margin: 4px 0;
  color: #475569;
}

.section-block {
  margin-bottom: 28px;
}

.section-block h2 {
  margin: 0 0 14px;
  font-size: 1.2rem;
}

.porto-form {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.porto-form h3 {
  margin: 0;
  font-size: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 10px;
}

@media (max-width: 680px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}

.porto-form input,
.porto-form select,
.porto-form textarea {
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-family: inherit;
  background: #fff;
}

.porto-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 900px) {
  .porto-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .porto-grid {
    grid-template-columns: 1fr;
  }
}

.porto-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.porto-img {
  width: 100%;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
}

.porto-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
}

.tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}

.tahun {
  color: #64748b;
}

.porto-card h3 {
  margin: 0;
  font-size: 1rem;
}

.porto-desc {
  margin: 0;
  font-size: 0.9rem;
  color: #334155;
}

.produk-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 860px) {
  .produk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .produk-grid {
    grid-template-columns: 1fr;
  }
}

.produk-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
}

.produk-card h3 {
  margin: 0 0 6px;
}

.harga {
  margin: 0 0 4px;
  font-weight: 700;
}

.stok {
  margin: 0 0 12px;
  font-size: 0.85rem;
  color: #64748b;
}

.btn-primary,
.btn-secondary,
.btn-hapus {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.88rem;
  cursor: pointer;
}

.btn-primary {
  background: #0f172a;
  color: #fff;
  border: none;
  align-self: flex-start;
}

.btn-secondary {
  background: #fff;
  color: #0f172a;
  border: 1px solid #cbd5e1;
}

.btn-hapus {
  background: #fff;
  color: #b91c1c;
  border: 1px solid #fecaca;
  align-self: flex-start;
  margin-top: auto;
}

.info-msg {
  margin: 0;
  color: #047857;
  font-size: 0.88rem;
}

.err-msg {
  margin: 0;
  color: #b91c1c;
  font-size: 0.88rem;
}

.state-box {
  padding: 24px 16px;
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