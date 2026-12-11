<script setup>
import { ref } from 'vue';
import { kelolaStokProdukApi } from '../api/upcyclingTransaksi';

const props = defineProps({
  produkList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['stok-diperbarui']);

const nilaiStok = ref({});
const catatanStok = ref({});
const pesanError = ref('');
const pesanSukses = ref('');

async function simpanStok(produk) {
  pesanError.value = '';
  pesanSukses.value = '';
  const stokBaru = Number(nilaiStok.value[produk.id] ?? produk.stok);

  try {
    const res = await kelolaStokProdukApi(produk.id, {
      stok: stokBaru,
      catatan: catatanStok.value[produk.id] || undefined,
    });
    pesanSukses.value = res.pesan || `Stok "${produk.nama}" diperbarui`;
    emit('stok-diperbarui');
  } catch (err) {
    pesanError.value = err.message;
  }
}
</script>

<template>
  <section class="trx-kartu" aria-labelledby="judul-stok">
    <h2 id="judul-stok">Stok produk upcycling</h2>
    <p v-if="pesanError" class="trx-galat" role="alert">{{ pesanError }}</p>
    <p v-if="pesanSukses" class="trx-sukses" role="status">{{ pesanSukses }}</p>

    <div v-if="produkList.length === 0">
      <p>Belum ada produk upcycling. Unggah produk pertamamu agar bisa dijual.</p>
      <router-link to="/produk-upcycling/tambah" class="tombol tombol-biru tombol-kecil">Unggah produk</router-link>
    </div>

    <div v-for="p in produkList" :key="p.id" class="stok-baris">
      <div class="trx-foto">
        <img v-if="p.ada_foto" :src="`/api/produk-upcycling/${p.id}/foto`" alt="" @error="(e) => (e.target.style.display = 'none')" />
      </div>
      <div>
        <h3>{{ p.nama }}</h3>
        <small>Stok sekarang <strong>{{ p.stok }}</strong> &middot; {{ p.status }}</small>
      </div>
      <div class="stok-form">
        <input type="number" min="0" :aria-label="`Stok baru ${p.nama}`" :value="nilaiStok[p.id] ?? p.stok" @input="nilaiStok[p.id] = $event.target.value" />
        <input type="text" placeholder="Catatan (opsional)" :aria-label="`Catatan stok ${p.nama}`" :value="catatanStok[p.id] || ''" @input="catatanStok[p.id] = $event.target.value" />
        <button type="button" class="tombol tombol-biru tombol-kecil" @click="simpanStok(p)">Simpan stok</button>
      </div>
    </div>
  </section>
</template>
