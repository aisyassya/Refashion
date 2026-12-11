<script setup>
import { onMounted, ref } from 'vue';
import { api } from '../lib/api';
import { rupiah } from '../lib/format';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';

const KATEGORI = [
  { nilai: 'perbaikan', label: 'Perbaikan' },
  { nilai: 'permintaan_kustom', label: 'Permintaan kustom' },
  { nilai: 'permintaan_upcycling', label: 'Permintaan upcycling' },
  { nilai: 'lainnya', label: 'Lainnya' },
];
const labelKategori = (nilai) => KATEGORI.find((k) => k.nilai === nilai)?.label || nilai;

const daftar = ref([]);
const loading = ref(true);
const proses = ref(false);
const galat = ref('');
const sukses = ref('');
const sedangUbah = ref(null); // id layanan yang diedit, null = tambah baru

const kosong = () => ({ nama_layanan: '', deskripsi: '', kategori: 'perbaikan', estimasi_hari: 3, harga_mulai: 0, status: 'aktif' });
const form = ref(kosong());

async function muat() {
  loading.value = true;
  try {
    const data = await api('/layanan-jahit/saya');
    daftar.value = Array.isArray(data.layanan) ? data.layanan : [];
  } catch (err) {
    galat.value = err.message;
  } finally {
    loading.value = false;
  }
}

function mulaiUbah(layanan) {
  sedangUbah.value = layanan.id;
  form.value = {
    nama_layanan: layanan.nama_layanan,
    deskripsi: layanan.deskripsi,
    kategori: layanan.kategori,
    estimasi_hari: layanan.estimasi_hari,
    harga_mulai: layanan.harga_mulai,
    status: layanan.status,
  };
  galat.value = '';
  sukses.value = '';
  document.getElementById('form-layanan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function batalUbah() {
  sedangUbah.value = null;
  form.value = kosong();
}

async function simpan() {
  galat.value = '';
  sukses.value = '';
  proses.value = true;
  const payload = {
    ...form.value,
    estimasi_hari: Number(form.value.estimasi_hari),
    harga_mulai: Number(form.value.harga_mulai),
  };
  try {
    if (sedangUbah.value) {
      await api(`/layanan-jahit/${sedangUbah.value}`, { method: 'PUT', body: payload });
      sukses.value = 'Layanan berhasil diperbarui.';
    } else {
      await api('/layanan-jahit', { method: 'POST', body: payload });
      sukses.value = 'Layanan baru berhasil ditambahkan dan sudah tampil di halaman Jasa Jahit.';
    }
    batalUbah();
    await muat();
  } catch (err) {
    galat.value = err.message;
  } finally {
    proses.value = false;
  }
}

async function gantiStatus(layanan) {
  galat.value = '';
  sukses.value = '';
  const baru = layanan.status === 'aktif' ? 'nonaktif' : 'aktif';
  try {
    await api(`/layanan-jahit/${layanan.id}`, {
      method: 'PUT',
      body: {
        nama_layanan: layanan.nama_layanan,
        deskripsi: layanan.deskripsi,
        kategori: layanan.kategori,
        estimasi_hari: layanan.estimasi_hari,
        harga_mulai: layanan.harga_mulai,
        status: baru,
      },
    });
    await muat();
  } catch (err) {
    galat.value = err.message;
  }
}

async function hapus(layanan) {
  if (!window.confirm(`Hapus layanan "${layanan.nama_layanan}"?`)) return;
  galat.value = '';
  sukses.value = '';
  try {
    await api(`/layanan-jahit/${layanan.id}`, { method: 'DELETE' });
    sukses.value = 'Layanan dihapus.';
    if (sedangUbah.value === layanan.id) batalUbah();
    await muat();
  } catch (err) {
    galat.value = err.message;
  }
}

onMounted(muat);
</script>

<template>
  <div>
    <KepalaTransaksi judul="Kelola layanan jahit" deskripsi="Atur jasa jahit yang kamu tawarkan. Layanan aktif tampil di halaman Jasa Jahit.">
      <router-link to="/jasa-jahit" class="tombol tombol-terang">Lihat halaman Jasa Jahit</router-link>
    </KepalaTransaksi>

    <div class="wadah trx-halaman trx-tata">
      <section class="trx-kolom" aria-labelledby="judul-daftar-layanan">
        <h2 id="judul-daftar-layanan" class="trx-judul-seksi">Layananmu</h2>
        <p v-if="sukses" class="trx-sukses" role="status">{{ sukses }}</p>
        <p v-if="galat" class="trx-galat" role="alert">{{ galat }}</p>
        <p v-if="loading" role="status">Memuat layanan...</p>

        <div v-else-if="daftar.length === 0" class="trx-kosong">
          <img src="/img/jahit.svg" alt="" />
          <h2>Belum ada layanan</h2>
          <p>Tambahkan layanan pertamamu lewat formulir di samping, misalnya "Tambal jeans robek".</p>
        </div>

        <ul v-else class="trx-daftar">
          <li v-for="l in daftar" :key="l.id" class="trx-kartu">
            <div class="layanan-baris">
              <div>
                <h3>{{ l.nama_layanan }}</h3>
                <span class="trx-chip">{{ labelKategori(l.kategori) }}</span>
                <span class="trx-chip">Estimasi {{ l.estimasi_hari }} hari</span>
                <span class="lencana-status" :class="l.status === 'aktif' ? 'st-selesai' : 'st-batal'">
                  {{ l.status === 'aktif' ? 'Tampil' : 'Disembunyikan' }}
                </span>
                <p>{{ l.deskripsi }}</p>
              </div>
              <span class="trx-harga">mulai {{ rupiah(l.harga_mulai) }}</span>
            </div>
            <div class="pesanan-aksi">
              <button type="button" class="tombol tombol-biru tombol-kecil" @click="mulaiUbah(l)">Ubah</button>
              <button type="button" class="tombol tombol-garis tombol-kecil" @click="gantiStatus(l)">
                {{ l.status === 'aktif' ? 'Sembunyikan' : 'Tampilkan lagi' }}
              </button>
              <button type="button" class="tombol-teks" @click="hapus(l)">Hapus</button>
            </div>
          </li>
        </ul>
      </section>

      <form id="form-layanan" class="trx-kartu form-layanan" @submit.prevent="simpan">
        <h2>{{ sedangUbah ? 'Ubah layanan' : 'Tambah layanan' }}</h2>

        <label class="trx-medan">
          <span>Nama layanan</span>
          <input v-model="form.nama_layanan" type="text" required minlength="3" maxlength="150" placeholder="Contoh: Tambal jeans robek" />
        </label>
        <label class="trx-medan">
          <span>Deskripsi</span>
          <textarea v-model="form.deskripsi" rows="4" required minlength="5" placeholder="Jelaskan apa yang kamu kerjakan dan bahan atau teknik yang dipakai"></textarea>
        </label>
        <label class="trx-medan">
          <span>Kategori</span>
          <select v-model="form.kategori">
            <option v-for="k in KATEGORI" :key="k.nilai" :value="k.nilai">{{ k.label }}</option>
          </select>
        </label>
        <label class="trx-medan">
          <span>Harga mulai dari (Rp)</span>
          <input v-model="form.harga_mulai" type="number" min="0" step="1000" required />
        </label>
        <label class="trx-medan">
          <span>Estimasi pengerjaan (hari)</span>
          <input v-model="form.estimasi_hari" type="number" min="1" max="365" required />
        </label>
        <label v-if="sedangUbah" class="trx-medan">
          <span>Status</span>
          <select v-model="form.status">
            <option value="aktif">Tampil di Jasa Jahit</option>
            <option value="nonaktif">Disembunyikan</option>
          </select>
        </label>

        <div class="pesanan-aksi">
          <button type="submit" class="tombol tombol-biru" :disabled="proses">
            {{ proses ? 'Menyimpan...' : sedangUbah ? 'Simpan perubahan' : 'Tambah layanan' }}
          </button>
          <button v-if="sedangUbah" type="button" class="tombol tombol-garis" @click="batalUbah">Batal</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.layanan-baris { display: flex; justify-content: space-between; gap: 1rem; align-items: flex-start; margin-bottom: 1rem; }
.layanan-baris h3 { font-size: 1.25rem; margin: 0 0 .2rem; overflow-wrap: anywhere; }
.layanan-baris p { margin: .5rem 0 0; overflow-wrap: anywhere; }
.form-layanan { position: sticky; top: 1rem; }
@media (max-width: 62rem) { .form-layanan { position: static; } }
@media (max-width: 40rem) { .layanan-baris { flex-direction: column; } }
</style>
