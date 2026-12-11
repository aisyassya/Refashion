<script setup>
// Pilihan metode pembayaran berbentuk kartu. Nilai mengikuti daftar `nilai` dari halaman pemanggil.
defineProps({
  modelValue: { type: String, required: true },
  opsi: { type: Array, required: true }, // ['transfer_bank', 'qris', ...]
});
defineEmits(['update:modelValue']);

const INFO = {
  transfer_bank: { judul: 'Transfer bank', ket: 'Kirim ke rekening penjual', ikon: 'M3 10l9-6 9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18' },
  transfer: { judul: 'Transfer bank', ket: 'Kirim ke rekening penjual', ikon: 'M3 10l9-6 9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18' },
  qris: { judul: 'QRIS', ket: 'Scan dari aplikasi apa pun', ikon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z' },
  e_wallet: { judul: 'E-wallet', ket: 'GoPay, OVO, DANA, dan lainnya', ikon: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 7l11-3v3m5 6h-3a1.5 1.5 0 000 3h3z' },
  ewallet: { judul: 'E-wallet', ket: 'GoPay, OVO, DANA, dan lainnya', ikon: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 7l11-3v3m5 6h-3a1.5 1.5 0 000 3h3z' },
  cod: { judul: 'Bayar di tempat', ket: 'Bayar saat barang tiba (COD)', ikon: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10' },
};
</script>

<template>
  <fieldset class="pilihan-bayar">
    <legend>Metode pembayaran</legend>
    <div class="pilihan-bayar-isi">
      <label v-for="nilai in opsi" :key="nilai" class="bayar-kartu">
        <input
          type="radio"
          name="metode-bayar"
          :value="nilai"
          :checked="modelValue === nilai"
          @change="$emit('update:modelValue', nilai)"
        />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path :d="INFO[nilai].ikon" />
        </svg>
        <span>
          <strong>{{ INFO[nilai].judul }}</strong>
          <small>{{ INFO[nilai].ket }}</small>
        </span>
      </label>
    </div>
  </fieldset>
</template>
