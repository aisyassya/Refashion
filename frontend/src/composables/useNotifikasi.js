import { ref } from 'vue';
import { ambilToken, api } from '../lib/api';

const belumDibaca = ref(0);

async function muatJumlah() {
  if (!ambilToken()) {
    belumDibaca.value = 0;
    return;
  }
  try {
    belumDibaca.value = (await api('/notifikasi/jumlah')).belumDibaca;
  } catch {
   
  }
}

export function useNotifikasi() {
  return { belumDibaca, muatJumlah };
}
