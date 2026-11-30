<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useNotifikasi } from '../composables/useNotifikasi';
import { api } from '../lib/api';

const { belumDibaca } = useNotifikasi();
const daftar = ref([]);
const memuat = ref(true);
const pesan = ref('');

const waktu = (nilai) =>
  new Date(nilai).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

async function muat() {
  try {
    const data = await api('/notifikasi');
    daftar.value = data.notifikasi;
    belumDibaca.value = data.belumDibaca;
  } catch (error) {
    pesan.value = error.message;
  } finally {
    memuat.value = false;
  }
}

async function tandai(url) {
  pesan.value = '';
  try {
    await api(url, { method: 'PATCH' });
    await muat();
  } catch (error) {
    pesan.value = error.message;
  }
}

function buka(item) {
  if (!item.dibaca) tandai(`/notifikasi/${item.id}/baca`);
}

onMounted(muat);
</script>

<template>
  <section class="wadah halaman">
    <h1>Notifikasi</h1>
    <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>
    <p v-if="memuat">Memuat notifikasi...</p>
    <p v-else-if="!daftar.length && !pesan">Belum ada notifikasi.</p>

    <button v-if="belumDibaca" type="button" class="tombol tombol-garis" @click="tandai('/notifikasi/baca-semua')">
      Tandai semua sudah dibaca
    </button>

    <ul class="notifikasi">
      <li v-for="item in daftar" :key="item.id" :class="{ baru: !item.dibaca }">
        <h2>{{ item.judul }}</h2>
        <p>{{ item.pesan }}</p>
        <small>{{ waktu(item.dibuat_pada) }}, {{ item.dibaca ? 'sudah dibaca' : 'belum dibaca' }}</small>
        <div class="aksi">
          <RouterLink v-if="item.tautan?.startsWith('/')" :to="item.tautan" @click="buka(item)">Lihat detail</RouterLink>
          <button v-if="!item.dibaca" type="button" class="tombol-teks" @click="buka(item)">Tandai dibaca</button>
        </div>
      </li>
    </ul>
  </section>
</template>
