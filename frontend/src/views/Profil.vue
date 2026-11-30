<script setup>
import { RouterLink, useRoute } from 'vue-router';
import { useAuth } from '../composables/useAuth';

const route = useRoute();
const { pengguna } = useAuth();
</script>

<template>
  <section v-if="pengguna" class="wadah halaman">
    <h1>Profil</h1>
    <p v-if="route.query.tersimpan" class="pesan-sukses" role="status">Profil tersimpan.</p>
    <dl class="data-profil">
      <div><dt>Nama</dt><dd>{{ pengguna.nama }}</dd></div>
      <div><dt>Email</dt><dd>{{ pengguna.email }}</dd></div>
      <div><dt>Jenis akun</dt><dd>{{ pengguna.peran === 'penjahit' ? 'Penjahit' : 'Pembeli' }}</dd></div>
      <div><dt>Nomor HP</dt><dd>{{ pengguna.no_hp || 'Belum diisi' }}</dd></div>
      <div><dt>Alamat</dt><dd>{{ pengguna.alamat || 'Belum diisi' }}</dd></div>
    </dl>
    <RouterLink to="/profil/edit" class="tombol tombol-biru">Edit Profil</RouterLink>
  </section>
</template>
