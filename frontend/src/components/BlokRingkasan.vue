<script setup>
import { computed } from 'vue';
import { rupiah } from '../lib/format';

const props = defineProps({
  judul: { type: String, required: true },
  data: { type: Object, required: true }, // { selesai, berjalan, jumlah, sumber, bulanan: [{bulan, total}] }
  tema: { type: String, default: 'jual' }, // 'jual' | 'beli'
  istilah: { type: String, default: 'Penjualan' },
  kosong: { type: String, default: 'Belum ada transaksi.' },
});

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const namaBulan = (kode) => NAMA_BULAN[Number(kode.slice(5, 7)) - 1];
const idJudul = computed(() => `judul-${props.tema}`);

const L = 560, T = 14, B = 30, H = 220;
const tinggiPlot = H - T - B;
const maksimum = computed(() => {
  const m = Math.max(1, ...props.data.bulanan.map((b) => b.total));
  const langkah = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / langkah) * langkah;
});
const kolom = computed(() => props.data.bulanan.map((b, i) => {
  const lebar = (L - 30) / 6;
  const tinggi = (b.total / maksimum.value) * tinggiPlot;
  return { ...b, nama: namaBulan(b.bulan), x: 30 + i * lebar, lebar, tinggi, y: T + tinggiPlot - tinggi };
}));
const garis = computed(() => [0, 0.5, 1].map((f) => ({ y: T + tinggiPlot - f * tinggiPlot, label: f === 0 ? '0' : singkat(maksimum.value * f) })));
function singkat(n) {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)} jt`;
  if (n >= 1000) return `${Math.round(n / 1000)} rb`;
  return String(n);
}
const maksSumber = computed(() => Math.max(1, ...props.data.sumber.map((s) => s.total)));
</script>

<template>
  <section class="dash-blok" :class="`dash-${tema}`" :aria-labelledby="idJudul">
    <h2 :id="idJudul" class="trx-judul-seksi">{{ judul }}</h2>

    <div class="dash-stat">
      <div class="dash-tile dash-tile-utama">
        <span class="dash-label">{{ istilah }} selesai</span>
        <strong>{{ rupiah(data.selesai) }}</strong>
        <small>dari pesanan yang sudah selesai</small>
      </div>
      <div class="dash-tile">
        <span class="dash-label">Masih diproses</span>
        <strong>{{ rupiah(data.berjalan) }}</strong>
        <small>belum selesai, belum dihitung</small>
      </div>
      <div class="dash-tile">
        <span class="dash-label">Jumlah transaksi</span>
        <strong>{{ data.jumlah }}</strong>
        <small>tanpa yang dibatalkan</small>
      </div>
    </div>

    <div v-if="data.jumlah > 0" class="dash-grafik-tata">
      <div class="trx-kartu">
        <h3>Enam bulan terakhir</h3>
        <svg :viewBox="`0 0 ${L} ${H}`" class="dash-grafik" role="img"
             :aria-label="`Grafik ${istilah.toLowerCase()} 6 bulan terakhir`">
          <g v-for="g in garis" :key="g.y">
            <line :x1="30" :x2="L" :y1="g.y" :y2="g.y" class="dash-garis" />
            <text x="0" :y="g.y + 4" class="dash-sumbu">{{ g.label }}</text>
          </g>
          <g v-for="k in kolom" :key="k.bulan">
            <rect :x="k.x + k.lebar * 0.2" :y="k.y" :width="k.lebar * 0.6" :height="k.tinggi" rx="3" class="dash-batang">
              <title>{{ k.nama }}: {{ rupiah(k.total) }}</title>
            </rect>
            <text :x="k.x + k.lebar / 2" :y="H - 10" text-anchor="middle" class="dash-sumbu">{{ k.nama }}</text>
          </g>
        </svg>
        <table class="trx-sr">
          <caption>{{ istilah }} per bulan</caption>
          <thead><tr><th>Bulan</th><th>Total</th></tr></thead>
          <tbody><tr v-for="b in data.bulanan" :key="b.bulan"><td>{{ b.bulan }}</td><td>{{ rupiah(b.total) }}</td></tr></tbody>
        </table>
      </div>

      <div class="trx-kartu">
        <h3>Rinciannya</h3>
        <ul class="dash-sumber">
          <li v-for="s in data.sumber" :key="s.sumber">
            <div class="dash-sumber-atas">
              <span>{{ s.sumber }} <small>({{ s.jumlah }})</small></span>
              <strong>{{ rupiah(s.total) }}</strong>
            </div>
            <div class="dash-bar"><span class="dash-batang" :style="{ width: (s.total / maksSumber) * 100 + '%' }"></span></div>
          </li>
        </ul>
      </div>
    </div>
    <p v-else class="trx-kartu dash-kosong">{{ kosong }}</p>
  </section>
</template>
