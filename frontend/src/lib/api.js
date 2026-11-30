const KUNCI = 'refashion_token';

export const ambilToken = () => localStorage.getItem(KUNCI);
export const simpanToken = (token) => localStorage.setItem(KUNCI, token);
export const hapusToken = () => localStorage.removeItem(KUNCI);

// Semua permintaan ke server lewat sini; token ikut dikirim otomatis
export async function api(url, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (ambilToken()) headers.Authorization = `Bearer ${ambilToken()}`;

  let respons;
  try {
    respons = await fetch(`/api${url}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error('Tidak bisa terhubung ke server.');
  }

  // Sesi habis saat memakai website: kembali ke halaman Masuk
  if (respons.status === 401 && ambilToken() && url !== '/auth/saya') {
    hapusToken();
    window.location.assign('/masuk');
  }

  const data = await respons.json().catch(() => null);
  if (!respons.ok || !data) {
    const error = new Error(data?.pesan || 'Server bermasalah. Pastikan server sudah dijalankan.');
    error.status = respons.status;
    throw error;
  }
  return data;
}
