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
  <div class="box">
    <h2>Kelola Stok Produk Upcycling</h2>
    <p v-if="pesanError" class="error">{{ pesanError }}</p>
    <p v-if="pesanSukses" class="sukses">{{ pesanSukses }}</p>
    <p v-if="produkList.length === 0">Belum ada produk upcycling.</p>

    <div v-for="p in produkList" :key="p.id" class="row">
      <div>
        <strong>{{ p.nama }}</strong>
        <div>Stok saat ini: <strong>{{ p.stok }}</strong> • Status: {{ p.status }}</div>
      </div>

      <div class="form">
        <input
          type="number"
          min="0"
          :placeholder="String(p.stok)"
          :value="nilaiStok[p.id] ?? p.stok"
          @input="nilaiStok[p.id] = $event.target.value"
        />
        <input
          type="text"
          placeholder="Catatan stok"
          :value="catatanStok[p.id] || ''"
          @input="catatanStok[p.id] = $event.target.value"
        />
        <button type="button" @click="simpanStok(p)">Update Stok</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.box { border: 1px solid #ddd; padding: 16px; border-radius: 8px; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #eee; }
.form { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.error { color: #b91c1c; }
.sukses { color: #15803d; }
</style>