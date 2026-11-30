<script setup>
import { reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const router = useRouter();
const { daftar } = useAuth();

const form = reactive({ nama: '', email: '', password: '', konfirmasi: '', peran: 'pembeli' });
const pesan = ref('');
const proses = ref(false);

async function kirim() {
  pesan.value = '';
  if (form.password !== form.konfirmasi) {
    pesan.value = 'Ulangi password harus sama dengan password';
    return;
  }
  proses.value = true;
  try {
    const { konfirmasi, ...data } = form;
    const akun = await daftar(data);
    await router.push(`/dashboard/${akun.peran}`);
  } catch (error) {
    pesan.value = error.message;
  } finally {
    proses.value = false;
  }
}
</script>

<template>
  <section class="wadah formulir">
    <h1>Daftar</h1>
    <form @submit.prevent="kirim">
      <fieldset>
        <legend>Daftar sebagai</legend>
        <label class="pilihan"><input v-model="form.peran" type="radio" value="pembeli" /> Pembeli atau pemilik pakaian</label>
        <label class="pilihan"><input v-model="form.peran" type="radio" value="penjahit" /> Penjahit</label>
      </fieldset>

      <label for="nama">Nama</label>
      <input id="nama" v-model="form.nama" autocomplete="name" minlength="3" maxlength="100" required />

      <label for="email">Email</label>
      <input id="email" v-model="form.email" type="email" autocomplete="email" maxlength="150" required />

      <label for="password">Password (minimal 8 karakter)</label>
      <input id="password" v-model="form.password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required />

      <label for="konfirmasi">Ulangi password</label>
      <input id="konfirmasi" v-model="form.konfirmasi" type="password" autocomplete="new-password" required />

      <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>

      <button type="submit" class="tombol tombol-biru" :disabled="proses">
        {{ proses ? 'Memproses...' : 'Daftar' }}
      </button>
    </form>
    <p>Sudah punya akun? <RouterLink to="/masuk">Masuk</RouterLink></p>
  </section>
</template>
