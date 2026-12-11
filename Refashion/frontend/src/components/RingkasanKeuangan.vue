<script setup>
import { computed } from 'vue';
import { rupiah } from '../lib/format';

const props = defineProps({ keuangan: { type: Object, required: true } });

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const namaBulan = (kode) => NAMA_BULAN[Number(kode.slice(5, 7)) - 1];

const masukTotal = computed(() => props.keuangan.pemasukan.selesai + props.keuangan.pemasukan.berjalan);
const keluarTotal = computed(() => props.keuangan.pengeluaran.selesai + props.keuangan.pengeluaran.berjalan);

// Grafik batang: dua batang per bulan, skala dibulatkan ke atas.
const L = 600, T = 18, B = 34, H = 250;
const maksimum = computed(() => {
  const m = Math.max(1, ...props.keuangan.bulanan.flatMap((b) => [b.pemasukan, b.pengeluaran]));
  const langkah = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / langkah) * langkah;
});
const tinggiPlot = H - T - B;
const tinggiBatang = (nilai) => (nilai / maksimum.value) * tinggiPlot;
const kolom = computed(() => props.keuangan.bulanan.map((b, i) => ({
  ...b,
  nama: namaBulan(b.bulan),
  x: 28 + i * ((L - 28) / 6),
  lebar: (L - 28) / 6,
})));
const garisBantu = computed(() => [0, 0.5, 1].map((f) => ({
  y: T + tinggiPlot - f * tinggiPlot,
  label: f === 0 ? '0' : singkat(maksimum.value * f),
})));
function singkat(n) {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)} jt`;
  if (n >= 1000) return `${Math.round(n / 1000)} rb`;
  return String(n);
}

const maksSumber = computed(() => Math.max(1, ...props.keuangan.sumber.map((s) => s.total)));
const adaData = computed(() => props.keuangan.jumlahTransaksi > 0);
</script>

<template>
  <section class="dash-keuangan" aria-labelledby="judul-keuangan">
    <h2 id="judul-keuangan" class="trx-judul-seksi">Ringkasan keuangan</h2>

    <div class="dash-stat">
      <div class="dash-tile">
        <span class="dash-label">Pemasukan</span>
        <strong>{{ rupiah(keuangan.pemasukan.selesai) }}</strong>
        <small>+ {{ rupiah(keuangan.pemasukan.berjalan) }} masih diproses</small>
      </div>
      <div class="dash-tile">
        <span class="dash-label">Pengeluaran</span>
        <strong>{{ rupiah(keuangan.pengeluaran.selesai) }}</strong>
        <small>+ {{ rupiah(keuangan.pengeluaran.berjalan) }} masih diproses</small>
      </div>
      <div class="dash-tile dash-tile-utama" :class="{ 'dash-minus': keuangan.selisih < 0 }">
        <span class="dash-label">Selisih bersih</span>
        <strong>{{ keuangan.selisih < 0 ? '-' : '' }}{{ rupiah(Math.abs(keuangan.selisih)) }}</strong>
        <small>pemasukan dikurangi pengeluaran, pesanan selesai</small>
      </div>
      <div class="dash-tile">
        <span class="dash-label">Transaksi</span>
        <strong>{{ keuangan.jumlahTransaksi }}</strong>
        <small>tidak termasuk yang dibatalkan</small>
      </div>
    </div>

    <div v-if="adaData" class="dash-grafik-tata">
      <div class="trx-kartu">
        <h3>Enam bulan terakhir</h3>
        <ul class="dash-legenda" aria-hidden="true">
          <li><span class="dash-kotak dash-masuk"></span>Pemasukan</li>
          <li><span class="dash-kotak dash-keluar"></span>Pengeluaran</li>
        </ul>
        <svg :viewBox="`0 0 ${L} ${H}`" class="dash-grafik" role="img"
             :aria-label="`Grafik pemasukan dan pengeluaran 6 bulan terakhir. Total pemasukan ${rupiah(masukTotal)}, total pengeluaran ${rupiah(keluarTotal)}.`">
          <g v-for="g in garisBantu" :key="g.y">
            <line :x1="28" :x2="L" :y1="g.y" :y2="g.y" class="dash-garis" />
            <text x="0" :y="g.y + 4" class="dash-sumbu">{{ g.label }}</text>
          </g>
          <g v-for="k in kolom" :key="k.bulan">
            <rect :x="k.x + k.lebar * 0.14" :y="T + tinggiPlot - tinggiBatang(k.pemasukan)" :width="k.lebar * 0.34"
                  :height="tinggiBatang(k.pemasukan)" rx="3" class="dash-masuk">
              <title>{{ k.nama }}: pemasukan {{ rupiah(k.pemasukan) }}</title>
            </rect>
            <rect :x="k.x + k.lebar * 0.5" :y="T + tinggiPlot - tinggiBatang(k.pengeluaran)" :width="k.lebar * 0.34"
                  :height="tinggiBatang(k.pengeluaran)" rx="3" class="dash-keluar">
              <title>{{ k.nama }}: pengeluaran {{ rupiah(k.pengeluaran) }}</title>
            </rect>
            <text :x="k.x + k.lebar / 2" :y="H - 12" text-anchor="middle" class="dash-sumbu">{{ k.nama }}</text>
          </g>
        </svg>
        <table class="trx-sr">
          <caption>Pemasukan dan pengeluaran per bulan</caption>
          <thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th></tr></thead>
          <tbody>
            <tr v-for="b in keuangan.bulanan" :key="b.bulan"><td>{{ b.bulan }}</td><td>{{ rupiah(b.pemasukan) }}</td><td>{{ rupiah(b.pengeluaran) }}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="trx-kartu">
        <h3>Dari mana uangnya</h3>
        <ul class="dash-sumber">
          <li v-for="s in keuangan.sumber" :key="s.sumber">
            <div class="dash-sumber-atas">
              <span>{{ s.sumber }} <small>({{ s.jumlah }})</small></span>
              <strong>{{ rupiah(s.total) }}</strong>
            </div>
            <div class="dash-bar"><span :class="s.arah === 'masuk' ? 'dash-masuk' : 'dash-keluar'" :style="{ width: (s.total / maksSumber) * 100 + '%' }"></span></div>
          </li>
        </ul>
      </div>
    </div>

    <div v-else class="trx-kosong">
      <img src="/img/produk.svg" alt="" />
      <h2>Belum ada transaksi</h2>
      <p>Grafik pemasukan dan pengeluaran akan muncul setelah kamu punya pesanan pertama.</p>
    </div>
  </section>
</template>
