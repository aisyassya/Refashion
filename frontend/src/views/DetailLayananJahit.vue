<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api } from '../lib/api';
import { kecilkanFoto } from '../lib/foto';
import { PENGANTARAN, rupiah } from '../lib/format';
import { useAuth } from '../composables/useAuth';
import KepalaTransaksi from '../components/KepalaTransaksi.vue';
import PilihanBayar from '../components/PilihanBayar.vue';

const route = useRoute();
const router = useRouter();
const { pengguna } = useAuth();

const layanan = ref(null);
const loading = ref(true);
const errorMsg = ref('');

const jumlah = ref(1);
const catatanPermintaan = ref('');
const catatanUkuran = ref('');
const foto = ref(null);
const pratinjau = ref('');
const pengantaran = ref('antar_toko');
const alamatJemput = ref('');
const metodeBayar = ref('transfer_bank');
const OPSI_BAYAR = ['transfer_bank', 'qris', 'e_wallet', 'cod'];
const submitting = ref(false);
const formError = ref('');

const total = computed(() => (layanan.value ? Number(layanan.value.harga_mulai || 0) * Math.max(1, Number(jumlah.value) || 1) : 0));
const bolehMemesan = computed(() => pengguna.value?.peran === 'pembeli');

async function muatDetail() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await api(`/layanan-jahit/${route.params.id}`);
    layanan.value = data.layanan || null;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat detail layanan jahit';
  } finally {
    loading.value = false;
  }
}

async function pilihFoto(event) {
  formError.value = '';
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    foto.value = await kecilkanFoto(file);
    pratinjau.value = foto.value;
  } catch (err) {
    foto.value = null;
    pratinjau.value = '';
    formError.value = err.message;
  }
}

async function kirimPesananJasa() {
  formError.value = '';
  if (!foto.value) {
    formError.value = 'Unggah foto barang yang akan dijahit.';
    return;
  }
  if (pengantaran.value === 'driver' && alamatJemput.value.trim().length < 10) {
    formError.value = 'Isi alamat penjemputan lengkap (minimal 10 karakter).';
    return;
  }
  submitting.value = true;
  try {
    await api('/pesanan-jasa', {
      method: 'POST',
      body: {
        layanan_id: layanan.value.id,
        jumlah: Math.max(1, Number(jumlah.value) || 1),
        catatan_permintaan: catatanPermintaan.value.trim(),
        catatan_ukuran: catatanUkuran.value.trim() || null,
        foto: foto.value,
        metode_pengantaran: pengantaran.value,
        alamat_jemput: pengantaran.value === 'driver' ? alamatJemput.value.trim() : null,
        metode_pembayaran: metodeBayar.value,
      },
    });
    router.push('/pesanan-jasa');
  } catch (err) {
    formError.value = err.message || 'Gagal mengirim pesanan jasa';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  muatDetail();
  if (pengguna.value?.alamat) alamatJemput.value = pengguna.value.alamat;
});
watch(() => route.params.id, muatDetail);
</script>

<template>
  <div>
    <KepalaTransaksi :judul="layanan?.nama_layanan || 'Detail layanan jahit'" :deskripsi="layanan ? `Oleh ${layanan.nama_penjahit}` : ''">
      <RouterLink to="/jasa-jahit" class="tombol tombol-terang">Kembali ke daftar layanan</RouterLink>
    </KepalaTransaksi>

    <div class="wadah trx-halaman">
      <p v-if="loading" role="status">Memuat detail layanan...</p>
      <p v-else-if="errorMsg" class="trx-galat" role="alert">{{ errorMsg }}</p>

      <div v-else-if="layanan" class="trx-tata">
        <section class="trx-kolom">
          <div class="trx-kartu">
            <h2>Tentang layanan</h2>
            <p>{{ layanan.deskripsi }}</p>
            <p>
              <span class="trx-chip">{{ layanan.kategori }}</span>
              <span class="trx-chip">Estimasi {{ layanan.estimasi_hari }} hari</span>
            </p>
            <p><strong>Penjahit:</strong> {{ layanan.nama_penjahit }}<br />
              <strong>Alamat toko:</strong> {{ layanan.alamat_penjahit || 'Belum dicantumkan' }}<br />
              <strong>Kontak:</strong> {{ layanan.no_hp_penjahit || 'Belum dicantumkan' }}</p>
            <RouterLink :to="`/penjahit/${layanan.penjahit_id}`" class="tombol tombol-garis">Lihat profil dan portofolio</RouterLink>
          </div>

          <form v-if="bolehMemesan" id="form-pesan" class="trx-kartu jasa-form" @submit.prevent="kirimPesananJasa">
            <h2>Pesan layanan ini</h2>

            <label class="trx-medan">
              <span>Foto barang yang akan dijahit</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" required @change="pilihFoto" />
              <small>Foto bagian yang rusak atau yang ingin diubah, supaya penjahit bisa menilai.</small>
            </label>
            <img v-if="pratinjau" :src="pratinjau" alt="Pratinjau foto barang" class="jasa-pratinjau" />

            <label class="trx-medan">
              <span>Jumlah barang</span>
              <input v-model="jumlah" type="number" min="1" max="100" required />
            </label>
            <label class="trx-medan">
              <span>Apa yang ingin dikerjakan</span>
              <textarea v-model="catatanPermintaan" rows="4" required minlength="5" placeholder="Contoh: Tambal lutut jeans yang robek, benang warna senada"></textarea>
            </label>
            <label class="trx-medan">
              <span>Catatan ukuran (boleh dikosongkan)</span>
              <input v-model="catatanUkuran" type="text" placeholder="Contoh: Lingkar pinggang 78 cm" />
            </label>

            <fieldset class="jasa-pengantaran">
              <legend>Cara barang sampai ke penjahit</legend>
              <label v-for="(info, nilai) in PENGANTARAN" :key="nilai" class="bayar-kartu">
                <input v-model="pengantaran" type="radio" name="pengantaran" :value="nilai" />
                <span>
                  <strong>{{ info.judul }}</strong>
                  <small>{{ info.ket }}</small>
                </span>
              </label>
            </fieldset>
            <p v-if="pengantaran === 'antar_toko'" class="jasa-info">
              Bawa barang ke: <strong>{{ layanan.alamat_penjahit || 'alamat toko belum dicantumkan, hubungi penjahit' }}</strong>
            </p>
            <label v-else class="trx-medan">
              <span>Alamat penjemputan</span>
              <textarea v-model="alamatJemput" rows="3" required minlength="10" placeholder="Alamat lengkap tempat driver mengambil barang"></textarea>
            </label>

            <PilihanBayar v-model="metodeBayar" :opsi="OPSI_BAYAR" />

            <p v-if="formError" class="trx-galat" role="alert">{{ formError }}</p>
            <button type="submit" class="tombol tombol-biru" :disabled="submitting">
              {{ submitting ? 'Mengirim...' : 'Kirim pesanan' }}
            </button>
          </form>

          <div v-else class="trx-kartu">
            <h2>Pesan layanan ini</h2>
            <p v-if="!pengguna">Masuk sebagai pembeli untuk memesan layanan jahit.</p>
            <p v-else>Akun penjahit tidak bisa memesan layanan jahit.</p>
            <RouterLink v-if="!pengguna" to="/masuk" class="tombol tombol-biru">Masuk</RouterLink>
          </div>
        </section>

        <aside class="trx-nota" aria-label="Ringkasan harga">
          <h2>Ringkasan</h2>
          <div class="nota-baris"><span>Harga layanan</span><span>{{ rupiah(layanan.harga_mulai) }}</span></div>
          <div class="nota-baris"><span>Jumlah</span><span>{{ Math.max(1, Number(jumlah) || 1) }}</span></div>
          <div class="nota-total"><span>Total bayar</span><strong>{{ rupiah(total) }}</strong></div>
          <p class="nota-catatan">Harga tetap sesuai layanan, tanpa estimasi tambahan.</p>
        </aside>
      </div>
    </div>
  </div>
</template>
