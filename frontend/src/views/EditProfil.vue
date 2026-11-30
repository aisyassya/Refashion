<script setup>
import { reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const router = useRouter();
const { pengguna, ubahProfil } = useAuth();

const form = reactive({
  nama: pengguna.value?.nama ?? '',
  no_hp: pengguna.value?.no_hp ?? '',
  alamat: pengguna.value?.alamat ?? '',
});
const pesan = ref('');
const proses = ref(false);

async function simpan() {
  pesan.value = '';
  proses.value = true;
  try {
    await ubahProfil(form);
    await router.push({ path: '/profil', query: { tersimpan: '1' } });
  } catch (error) {
    pesan.value = error.message;
  } finally {
    proses.value = false;
  }
}
</script>

<template>
  <section class="wadah formulir">
    <h1>Edit Profil</h1>
    <form @submit.prevent="simpan">
      <label for="nama">Nama</label>
      <input id="nama" v-model="form.nama" autocomplete="name" minlength="3" maxlength="100" required />

      <label for="no_hp">Nomor HP</label>
      <input id="no_hp" v-model="form.no_hp" type="tel" autocomplete="tel" maxlength="16" />

      <label for="alamat">Alamat</label>
      <textarea id="alamat" v-model="form.alamat" rows="4" autocomplete="street-address" maxlength="500"></textarea>

      <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>

      <button type="submit" class="tombol tombol-biru" :disabled="proses">
        {{ proses ? 'Menyimpan...' : 'Simpan Profil' }}
      </button>
    </form>
    <p><RouterLink to="/profil">Batal</RouterLink></p>
  </section>
</template>
