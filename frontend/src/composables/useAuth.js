import { readonly, ref } from 'vue';
import { ambilToken, api, hapusToken, simpanToken } from '../lib/api';

// Dipakai bersama oleh semua halaman
const pengguna = ref(null);

export async function muatSesi() {
  if (pengguna.value || !ambilToken()) return;
  try {
    pengguna.value = (await api('/auth/saya')).pengguna;
  } catch (error) {
    if (error.status === 401) hapusToken();
  }
}

async function mulaiSesi(url, body) {
  const data = await api(url, { method: 'POST', body });
  simpanToken(data.token);
  pengguna.value = data.pengguna;
  return data.pengguna;
}

export function useAuth() {
  return {
    pengguna: readonly(pengguna),
    daftar: (data) => mulaiSesi('/auth/daftar', data),
    masuk: (data) => mulaiSesi('/auth/masuk', data),
    async ubahProfil(data) {
      pengguna.value = (await api('/profil', { method: 'PUT', body: data })).pengguna;
    },
    keluar() {
      hapusToken();
      pengguna.value = null;
    },
  };
}
