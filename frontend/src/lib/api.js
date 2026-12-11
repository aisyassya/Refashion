const KUNCI = 'refashion_token';

export const ambilToken = () => localStorage.getItem(KUNCI);
export const simpanToken = (token) => localStorage.setItem(KUNCI, token);
export const hapusToken = () => localStorage.removeItem(KUNCI);

export async function api(url, { method = 'GET', body } = {}) {
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = {};

  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (ambilToken()) {
    headers.Authorization = `Bearer ${ambilToken()}`;
  }

  let respons;
  try {
    respons = await fetch(`/api${url}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new Error('Tidak bisa terhubung ke server.');
  }

  if (respons.status === 401 && ambilToken() && url !== '/auth/saya') {
    hapusToken();
    window.location.assign('/masuk');
  }

  const data = await respons.json().catch(() => null);
  if (!respons.ok || !data) {
    const error = new Error(
      data?.pesan || 'Server bermasalah. Pastikan server sudah dijalankan.',
    );
    error.status = respons.status;
    throw error;
  }
  return data;
}

export async function ambilGambarBlob(url) {
  const respons = await fetch(`/api${url}`, { headers: { Authorization: `Bearer ${ambilToken()}` } });
  if (!respons.ok) throw new Error('Foto tidak bisa dimuat.');
  return URL.createObjectURL(await respons.blob());
}
