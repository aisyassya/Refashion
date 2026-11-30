<script setup>
import { onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { kecilkanFoto } from '../lib/foto';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

// Ada id di alamat berarti mode edit
const id = route.params.id;
const form = reactive({ nama: '', deskripsi: '', kerusakan: '', ukuran: '', harga: '', foto: null });
const pratinjau = ref('');
const siap = ref(!id);
const pesan = ref('');
const proses = ref(false);
const memprosesFoto = ref(false);

onMounted(async () => {
  if (!id) return;
  try {
    const { pakaian } = await api(`/pakaian-rusak/${id}`);
    if (pakaian.pemilik_id !== pengguna.value.id || pakaian.status !== 'tersedia') {
      pesan.value = 'Pakaian ini tidak bisa kamu ubah.';
      return;
    }
    const { nama, deskripsi, kerusakan, ukuran, harga } = pakaian;
    Object.assign(form, { nama, deskripsi, kerusakan, harga, ukuran: ukuran ?? '' });
    pratinjau.value = pakaian.foto_url;
    siap.value = true;
  } catch (error) {
    pesan.value = error.message;
  }
});

async function pilihFoto(event) {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  pesan.value = '';
  memprosesFoto.value = true;
  try {
    form.foto = await kecilkanFoto(file);
    pratinjau.value = form.foto;
  } catch (error) {
    pesan.value = error.message;
    input.value = '';
  } finally {
    memprosesFoto.value = false;
  }
}

async function simpan() {
  pesan.value = '';
  proses.value = true;
  try {
    const { pakaian } = await api(id ? `/pakaian-rusak/${id}` : '/pakaian-rusak', {
      method: id ? 'PUT' : 'POST',
      body: { ...form, harga: Number(form.harga) },
    });
    await router.push(`/pakaian-rusak/${pakaian.id}`);
  } catch (error) {
    pesan.value = error.message;
  } finally {
    proses.value = false;
  }
}
</script>

<template>
  <section class="wadah formulir">
    <h1>{{ id ? 'Edit Pakaian' : 'Tambah Pakaian' }}</h1>
    <p v-if="!siap && !pesan">Memuat data...</p>

    <form v-if="siap" @submit.prevent="simpan">
      <label for="foto">{{ id ? 'Ganti foto (boleh dikosongkan)' : 'Foto pakaian' }}</label>
      <input id="foto" type="file" accept="image/jpeg,image/png,image/webp" :required="!id" @change="pilihFoto" />
      <img v-if="pratinjau" :src="pratinjau" alt="Pratinjau foto pakaian" class="pratinjau" />

      <label for="nama">Nama pakaian</label>
      <input id="nama" v-model="form.nama" minlength="3" maxlength="150" required />

      <label for="kerusakan">Kerusakan</label>
      <textarea id="kerusakan" v-model="form.kerusakan" rows="2" minlength="3" maxlength="1000" required></textarea>

      <label for="deskripsi">Deskripsi (bahan, warna, kondisi lain)</label>
      <textarea id="deskripsi" v-model="form.deskripsi" rows="4" minlength="10" maxlength="2000" required></textarea>

      <label for="ukuran">Ukuran</label>
      <select id="ukuran" v-model="form.ukuran">
        <option value="">Tidak disebutkan</option>
        <option>XS</option><option>S</option><option>M</option><option>L</option>
        <option>XL</option><option>XXL</option><option>Lainnya</option>
      </select>

      <label for="harga">Harga (Rp)</label>
      <input id="harga" v-model="form.harga" type="number" min="0" max="100000000" step="1" required />

      <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>

      <button type="submit" class="tombol tombol-biru" :disabled="proses || memprosesFoto">
        {{ proses ? 'Menyimpan...' : 'Simpan Pakaian' }}
      </button>
    </form>

    <p v-else-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>
    <p><RouterLink to="/pakaian-rusak">Batal</RouterLink></p>
  </section>
</template>
