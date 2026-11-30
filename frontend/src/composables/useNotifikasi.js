import { ref } from 'vue';
import { ambilToken, api } from '../lib/api';

// Angka yang sama dipakai navbar dan halaman Notifikasi
const belumDibaca = ref(0);

async function muatJumlah() {
  if (!ambilToken()) {
    belumDibaca.value = 0;
    return;
  }
  try {
    belumDibaca.value = (await api('/notifikasi/jumlah')).belumDibaca;
  } catch {
    // Angka di navbar tidak penting sampai harus menampilkan pesan error
  }
}

export function useNotifikasi() {
  return { belumDibaca, muatJumlah };
}
