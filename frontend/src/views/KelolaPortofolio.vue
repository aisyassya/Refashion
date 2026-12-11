<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { kecilkanFoto } from '../lib/foto';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';

const { pengguna } = useAuth();
const KATEGORI = [
  { nilai: 'upcycling', label: 'Upcycling' },
  { nilai: 'kustom', label: 'Kustom' },
  { nilai: 'perbaikan', label: 'Perbaikan' },
  { nilai: 'lainnya', label: 'Lainnya' },
];

const daftar = ref([]);
const loading = ref(true);
const proses = ref(false);
const galat = ref('');
const sukses = ref('');
const kosong = () => ({ judul: '', kategori: 'upcycling', tahun_karya: new Date().getFullYear(), deskripsi: '', foto_url: null });
const form = ref(kosong());
const pratinjau = ref('');
const inputFoto = ref(null);

async function muat() {
  loading.value = true;
  try {
    const data = await api(`/portofolio-penjahit/penjahit/${pengguna.value.id}`);
    daftar.value = Array.isArray(data.portofolio) ? data.portofolio : [];
  } catch (err) {
    galat.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function pilihFoto(event) {
  galat.value = '';
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    form.value.foto_url = await kecilkanFoto(file);
    pratinjau.value = form.value.foto_url;
  } catch (err) {
    form.value.foto_url = null;
    pratinjau.value = '';
    galat.value = err.message;
  }
}

async function simpan() {
  galat.value = '';
  sukses.value = '';
  if (!form.value.foto_url) {
    galat.value = 'Unggah foto karya dulu.';
    return;
  }
  proses.value = true;
  try {
    await api('/portofolio-penjahit', {
      method: 'POST',
      body: { ...form.value, tahun_karya: form.value.tahun_karya ? Number(form.value.tahun_karya) : null },
    });
    sukses.value = 'Karya ditambahkan ke portofoliomu.';
    form.value = kosong();
    pratinjau.value = '';
    if (inputFoto.value) inputFoto.value.value = '';
    await muat();
  } catch (err) {
    galat.value = err.message;
  } finally {
    proses.value = false;
  }
}

async function hapus(item) {
  if (!window.confirm(`Hapus karya "${item.judul}"?`)) return;
  galat.value = '';
  sukses.value = '';
  try {
    await api(`/portofolio-penjahit/${item.id}`, { method: 'DELETE' });
    sukses.value = 'Karya dihapus.';
    await muat();
  } catch (err) {
    galat.value = err.message;
  }
}

onMounted(muat);
</script>

<template>
  <div>
    <KepalaTransaksi judul="Kelola portofolio" deskripsi="Pamerkan hasil jahitan dan upcycling-mu. Karya tampil di halaman profil penjahit.">
      <RouterLink :to="`/penjahit/${pengguna?.id}`" class="tombol tombol-terang">Lihat profil publikku</RouterLink>
    </KepalaTransaksi>

    <div class="wadah trx-halaman trx-tata">
      <section class="trx-kolom" aria-labelledby="judul-karya">
        <h2 id="judul-karya" class="trx-judul-seksi">Karyamu</h2>
        <p v-if="sukses" class="trx-sukses" role="status">{{ sukses }}</p>
        <p v-if="galat" class="trx-galat" role="alert">{{ galat }}</p>
        <p v-if="loading" role="status">Memuat portofolio...</p>
        <div v-else-if="daftar.length === 0" class="trx-kosong">
          <img src="/img/produk.svg" alt="" />
          <h2>Portofolio masih kosong</h2>
          <p>Tambahkan karya pertamamu lewat formulir di samping. Foto yang bagus membantu pembeli percaya.</p>
        </div>
        <ul v-else class="porto-daftar">
          <li v-for="k in daftar" :key="k.id" class="trx-kartu porto-kartu">
            <img v-if="k.foto_url" :src="k.foto_url" :alt="`Foto karya ${k.judul}`" loading="lazy" />
            <div>
              <h3>{{ k.judul }}</h3>
              <span class="trx-chip">{{ k.kategori }}</span>
              <span v-if="k.tahun_karya" class="trx-chip">{{ k.tahun_karya }}</span>
              <p>{{ k.deskripsi }}</p>
              <button type="button" class="tombol-teks" @click="hapus(k)">Hapus</button>
            </div>
          </li>
        </ul>
      </section>

      <form class="trx-kartu form-layanan" @submit.prevent="simpan">
        <h2>Tambah karya</h2>
        <label class="trx-medan">
          <span>Foto karya</span>
          <input ref="inputFoto" type="file" accept="image/jpeg,image/png,image/webp" required @change="pilihFoto" />
        </label>
        <img v-if="pratinjau" :src="pratinjau" alt="Pratinjau foto karya" class="jasa-pratinjau" />
        <label class="trx-medan">
          <span>Judul karya</span>
          <input v-model="form.judul" type="text" required minlength="3" maxlength="150" placeholder="Contoh: Tote bag dari jeans bekas" />
        </label>
        <label class="trx-medan">
          <span>Kategori</span>
          <select v-model="form.kategori">
            <option v-for="k in KATEGORI" :key="k.nilai" :value="k.nilai">{{ k.label }}</option>
          </select>
        </label>
        <label class="trx-medan">
          <span>Tahun karya</span>
          <input v-model="form.tahun_karya" type="number" min="1900" max="2100" />
        </label>
        <label class="trx-medan">
          <span>Cerita singkat</span>
          <textarea v-model="form.deskripsi" rows="4" required minlength="5" placeholder="Bahan yang dipakai, teknik, dan lama pengerjaan"></textarea>
        </label>
        <button type="submit" class="tombol tombol-biru" :disabled="proses">{{ proses ? 'Menyimpan...' : 'Tambah ke portofolio' }}</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.form-layanan { position: sticky; top: 1rem; }
@media (max-width: 62rem) { .form-layanan { position: static; } }
</style>
