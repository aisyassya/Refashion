<script setup>
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const route = useRoute();
const router = useRouter();
const { masuk } = useAuth();

const form = reactive({ email: '', password: '' });
const pesan = ref('');
const proses = ref(false);

async function kirim() {
  pesan.value = '';
  proses.value = true;
  try {
    const akun = await masuk(form);
    const lanjut = route.query.lanjut;
    await router.push(typeof lanjut === 'string' ? lanjut : `/dashboard/${akun.peran}`);
  } catch (error) {
    pesan.value = error.message;
  } finally {
    proses.value = false;
  }
}
</script>

<template>
  <section class="wadah formulir">
    <h1>Masuk</h1>
    <form @submit.prevent="kirim">
      <label for="email">Email</label>
      <input id="email" v-model="form.email" type="email" autocomplete="email" required />

      <label for="password">Password</label>
      <input id="password" v-model="form.password" type="password" autocomplete="current-password" required />

      <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>

      <button type="submit" class="tombol tombol-biru" :disabled="proses">
        {{ proses ? 'Memproses...' : 'Masuk' }}
      </button>
    </form>
    <p>Belum punya akun? <RouterLink to="/daftar">Daftar</RouterLink></p>
  </section>
</template>
