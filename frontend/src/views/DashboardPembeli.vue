
<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { api } from '../lib/api';

const { pengguna } = useAuth();
const data = ref(null);
const pesan = ref('');

onMounted(async () => {
  try {
    data.value = await api('/dashboard/pembeli');
  } catch (error) {
    pesan.value = error.message;
  }
});
</script>

<template>
  <section class="wadah halaman">
    <h1>Halo, {{ pengguna?.nama }}</h1>

    <p v-if="pengguna && (!pengguna.no_hp || !pengguna.alamat)">
      Nomor HP atau alamatmu belum diisi.
      <RouterLink to="/profil/edit">Lengkapi profil</RouterLink>
    </p>

    <p v-if="pesan" class="pesan-galat" role="alert">
      {{ pesan }}
    </p>

    <p v-else-if="!data">Memuat ringkasan...</p>

    <ul v-else class="ringkasan">
      <li><strong>{{ data.pakaian.tersedia }}</strong> Pakaian tersedia</li>
      <li><strong>{{ data.pakaian.dipesan }}</strong> Pakaian dipesan</li>
      <li><strong>{{ data.pakaian.terjual }}</strong> Pakaian terjual</li>
      <li><strong>{{ data.notifikasiBaru }}</strong> Notifikasi belum dibaca</li>
    </ul>

    <div class="aksi">
      <RouterLink to="/pakaian-rusak/tambah" class="tombol tombol-biru">
        Tambah Pakaian
      </RouterLink>

      <RouterLink to="/pakaian-rusak/saya" class="tombol tombol-garis">
        Pakaian Saya
      </RouterLink>

      <RouterLink to="/produk" class="tombol tombol-garis">
        Lihat Produk Upcycling
      </RouterLink>

      <RouterLink to="/produk-upcycling/transaksi" class="tombol tombol-biru">
        Keranjang & Pesanan Upcycling
      </RouterLink>

      <RouterLink to="/jasa-jahit" class="tombol tombol-garis">
        Cari Jasa Jahit
      </RouterLink>

      <RouterLink to="/pesanan-jasa" class="tombol tombol-biru">
        Riwayat Pesanan Jasa Jahit
      </RouterLink>

      <RouterLink to="/pesanan-pakaian" class="tombol tombol-biru">
        Pesanan Pakaian Rusak Saya
      </RouterLink>
    </div>
  </section>
</template>
