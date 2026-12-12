<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../lib/api';

const route = useRoute();
const router = useRouter();

const produkId = computed(() => route.params.id);
const isEdit = computed(() => Boolean(produkId.value));

const nama = ref('');
const kategori = ref('atasan');
const ukuran = ref('All Size');
const bahanAsal = ref('');
const harga = ref('');
const stok = ref(1);
const status = ref('tersedia');
const deskripsi = ref('');
const fileFoto = ref(null);
const previewFoto = ref('');
let objectUrlAktif = '';

const loadingData = ref(false);
const submitting = ref(false);
const errorMsg = ref('');

const KATEGORI_OPSI = [
  { value: 'atasan', label: 'Atasan' },
  { value: 'bawahan', label: 'Bawahan' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'dress', label: 'Dress' },
  { value: 'tas', label: 'Tas' },
  { value: 'aksesoris', label: 'Aksesoris' },
  { value: 'lainnya', label: 'Lainnya' },
];

const STATUS_OPSI = [
  { value: 'tersedia', label: 'Tersedia' },
  { value: 'habis', label: 'Habis' },
  { value: 'arsip', label: 'Arsip' },
];

function bersihkanObjectUrl() {
  if (objectUrlAktif) {
    URL.revokeObjectURL(objectUrlAktif);
    objectUrlAktif = '';
  }
}

function tanganiPilihFoto(event) {
  const file = event.target.files?.[0] || null;
  errorMsg.value = '';
  bersihkanObjectUrl();

  if (!file) {
    fileFoto.value = null;
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    errorMsg.value = 'Format foto harus JPG, PNG, atau WebP.';
    event.target.value = '';
    fileFoto.value = null;
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    errorMsg.value = 'Ukuran foto maksimal 2 MB.';
    event.target.value = '';
    fileFoto.value = null;
    return;
  }

  fileFoto.value = file;
  objectUrlAktif = URL.createObjectURL(file);
  previewFoto.value = objectUrlAktif;
}

async function muatProdukEdit() {
  if (!isEdit.value) return;
  loadingData.value = true;
  errorMsg.value = '';
  try {
    const data = await api(`/produk-upcycling/${produkId.value}`);
    const p = data.produk || data.data || data;
    nama.value = p.nama || '';
    kategori.value = p.kategori || 'lainnya';
    ukuran.value = p.ukuran || 'All Size';
    bahanAsal.value = p.bahan_asal || '';
    harga.value = p.harga ?? '';
    stok.value = p.stok ?? 1;
    status.value = p.status || 'tersedia';
    deskripsi.value = p.deskripsi || '';
    if (p.ada_foto) {
      previewFoto.value = `/api/produk-upcycling/${p.id}/foto`;
    }
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat data produk untuk diedit';
  } finally {
    loadingData.value = false;
  }
}

async function simpanProduk() {
  errorMsg.value = '';

  if (nama.value.trim().length < 3) {
    errorMsg.value = 'Nama produk minimal 3 karakter.';
    return;
  }
  if (deskripsi.value.trim().length < 10) {
    errorMsg.value = 'Deskripsi produk minimal 10 karakter.';
    return;
  }
  if (Number(harga.value) < 1000) {
    errorMsg.value = 'Harga produk minimal Rp1.000.';
    return;
  }

  submitting.value = true;
  try {
    const url = isEdit.value
      ? `/produk-upcycling/${produkId.value}`
      : '/produk-upcycling';
    const method = isEdit.value ? 'PUT' : 'POST';

    const nilaiHarga = Math.round(Number(harga.value));
    const nilaiStok = Math.max(0, Math.round(Number(stok.value)));

    let data;
    if (fileFoto.value) {
      const formData = new FormData();
      formData.append('nama', nama.value.trim());
      formData.append('kategori', kategori.value);
      formData.append('ukuran', ukuran.value.trim() || 'All Size');
      formData.append('bahan_asal', bahanAsal.value.trim());
      formData.append('harga', String(nilaiHarga));
      formData.append('stok', String(nilaiStok));
      formData.append('status', status.value);
      formData.append('deskripsi', deskripsi.value.trim());
      formData.append('foto', fileFoto.value);

      data = await api(url, {
        method,
        body: formData,
      });
    } else {
      data = await api(url, {
        method,
        body: {
          nama: nama.value.trim(),
          kategori: kategori.value,
          ukuran: ukuran.value.trim() || 'All Size',
          bahan_asal: bahanAsal.value.trim() || null,
          harga: nilaiHarga,
          stok: nilaiStok,
          status: status.value,
          deskripsi: deskripsi.value.trim(),
        },
      });
    }

    const tersimpan = data.produk || data.data || data;
    const targetId = tersimpan?.id || produkId.value;
    if (targetId) {
      router.push(`/produk-upcycling/${targetId}`);
    } else {
      router.push('/produk-upcycling');
    }
  } catch (err) {
    errorMsg.value = err.message || 'Terjadi kesalahan saat menyimpan produk';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  muatProdukEdit();
});

onBeforeUnmount(() => {
  bersihkanObjectUrl();
});
</script>

<template>
  <section class="form-page">
    <header class="page-header">
      <div>
        <h1>{{ isEdit ? 'Edit Produk Upcycling' : 'Unggah Produk Upcycling' }}</h1>
        <p>
          {{
            isEdit
              ? 'Perbarui informasi dan stok produk hasil upcycling milikmu.'
              : 'Tambahkan produk kreatif hasil daur ulang pakaian ke marketplace.'
          }}
        </p>
      </div>
      <router-link to="/produk-upcycling" class="btn-secondary">
        Kembali
      </router-link>
    </header>

    <div v-if="loadingData" class="state-box">Memuat data produk...</div>

    <form v-else class="form-card" @submit.prevent="simpanProduk">
      <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

      <div class="form-group">
        <label for="nama">Nama Produk *</label>
        <input
          id="nama"
          v-model="nama"
          type="text"
          placeholder="Contoh: Jaket Patchwork Denim Upcycle"
          required
        />
      </div>

      <div class="row-2">
        <div class="form-group">
          <label for="kategori">Kategori *</label>
          <select id="kategori" v-model="kategori" required>
            <option
              v-for="opt in KATEGORI_OPSI"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="ukuran">Ukuran</label>
          <input
            id="ukuran"
            v-model="ukuran"
            type="text"
            placeholder="Contoh: All Size / M / L"
          />
        </div>
      </div>

      <div class="row-4">
        <div class="form-group">
          <label for="harga">Harga (Rp) *</label>
          <input
            id="harga"
            v-model="harga"
            type="number"
            min="1000"
            step="100"
            placeholder="85000"
            required
          />
        </div>

        <div class="form-group">
          <label for="stok">Stok *</label>
          <input
            id="stok"
            v-model="stok"
            type="number"
            min="0"
            step="1"
            required
          />
        </div>

        <div class="form-group">
          <label for="status">Status Produk</label>
          <select id="status" v-model="status">
            <option
              v-for="opt in STATUS_OPSI"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="bahanAsal">Bahan Asal (Opsional)</label>
          <input
            id="bahanAsal"
            v-model="bahanAsal"
            type="text"
            placeholder="Contoh: Celana jeans & kemeja katun bekas"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="deskripsi">Deskripsi Produk *</label>
        <textarea
          id="deskripsi"
          v-model="deskripsi"
          rows="4"
          placeholder="Jelaskan proses upcycling, detail jahitan, kondisi bahan, dan keunikan produk..."
          required
        ></textarea>
      </div>

      <div class="form-group">
        <label for="foto">Foto Produk (JPG, PNG, WebP — Maks. 2 MB)</label>
        <input
          id="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          @change="tanganiPilihFoto"
        />
        <img
          v-if="previewFoto"
          :src="previewFoto"
          alt="Pratinjau produk upcycling"
          class="preview-img"
        />
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-primary" :disabled="submitting">
          {{
            submitting
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan'
                : 'Publikasikan Produk'
          }}
        </button>
        <router-link to="/produk-upcycling" class="btn-secondary">
          Batal
        </router-link>
      </div>
    </form>
  </section>
</template>

<style scoped>
.form-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 24px 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.form-card,
.state-box {
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}

.row-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.row-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 820px) {
  .row-2,
  .row-4 {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .row-2,
  .row-4 {
    grid-template-columns: 1fr;
  }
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

.preview-img {
  margin-top: 10px;
  max-width: 240px;
  max-height: 200px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.alert-error {
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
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
  padding: 10px 16px;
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
