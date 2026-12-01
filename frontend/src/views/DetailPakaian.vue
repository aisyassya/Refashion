<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';
import { LABEL_STATUS, rupiah } from '../lib/format';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

const item = ref(null);
const pesan = ref('');
const proses = ref(false);
const bisaDiubah = computed(
  () => item.value?.pemilik_id === pengguna.value?.id && item.value?.status === 'tersedia',
);

onMounted(async () => {
  try {
    item.value = (await api(`/pakaian-rusak/${route.params.id}`)).pakaian;
  } catch (error) {
    pesan.value = error.message;
  }
});

async function hapus() {
  if (!window.confirm(`Hapus "${item.value.nama}"? Data tidak bisa dikembalikan.`)) return;
  proses.value = true;
  pesan.value = '';
  try {
    await api(`/pakaian-rusak/${item.value.id}`, { method: 'DELETE' });
    await router.push('/pakaian-rusak/saya');
  } catch (error) {
    pesan.value = error.message;
  } finally {
    proses.value = false;
  }
}
</script>

<template>
  <section class="wadah halaman">
    <p><RouterLink to="/pakaian-rusak">Kembali ke Pakaian Rusak</RouterLink></p>
    <p v-if="pesan" class="pesan-galat" role="alert">{{ pesan }}</p>
    <p v-else-if="!item">Memuat detail...</p>

    <div v-if="item" class="detail">
      <img v-if="item.foto_url" :src="item.foto_url" :alt="item.nama" />
      <div>
        <h1>{{ item.nama }}</h1>
        <p class="harga">{{ rupiah(item.harga) }}</p>
        <dl class="data-profil">
          <div><dt>Status</dt><dd>{{ LABEL_STATUS[item.status] }}</dd></div>
          <div><dt>Ukuran</dt><dd>{{ item.ukuran || 'Tidak disebutkan' }}</dd></div>
          <div><dt>Kerusakan</dt><dd>{{ item.kerusakan }}</dd></div>
          <div><dt>Deskripsi</dt><dd>{{ item.deskripsi }}</dd></div>
          <div><dt>Penjual</dt><dd>{{ item.pemilik_nama }}</dd></div>
        </dl>

        <div v-if="bisaDiubah" class="aksi">
          <RouterLink :to="`/pakaian-rusak/${item.id}/edit`" class="tombol tombol-biru">Edit Pakaian</RouterLink>
          <button type="button" class="tombol tombol-garis" :disabled="proses" @click="hapus">Hapus Pakaian</button>
        </div>
        <!-- hanifaa ntar tombol beli / keranjang untuk penjahit ditambahkan di sini -->
      </div>
    </div>
  </section>
</template>
