const BASE_URL = '/api/produk-upcycling';

function getHeaders(extra = {}) {
  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token') ||
    sessionStorage.getItem('token');

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: getHeaders(options.headers),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.pesan || data.message || 'Terjadi kesalahan pada server');
  }
  return data;
}

// Keranjang
export const ambilKeranjangApi = () => request('/keranjang');
export const tambahKeranjangApi = (produk_id, jumlah = 1) =>
  request('/keranjang', {
    method: 'POST',
    body: JSON.stringify({ produk_id, jumlah }),
  });
export const ubahJumlahKeranjangApi = (id, jumlah) =>
  request(`/keranjang/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ jumlah }),
  });
export const hapusKeranjangApi = (id) =>
  request(`/keranjang/${id}`, { method: 'DELETE' });

// Checkout & Pembayaran
export const checkoutUpcyclingApi = (payload) =>
  request('/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const konfirmasiPembayaranApi = (pesananId, status_pembayaran = 'dibayar') =>
  request(`/pesanan/${pesananId}/pembayaran`, {
    method: 'PATCH',
    body: JSON.stringify({ status_pembayaran }),
  });

// Pesanan Pembeli, Riwayat Penjualan & Status Pesanan
export const ambilPesananSayaApi = () => request('/pesanan/saya');
export const ambilRiwayatPenjualanApi = () => request('/penjualan/saya');
export const ubahStatusPesananApi = (pesananId, payload) =>
  request(`/pesanan/${pesananId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

// Stok Produk Upcycling (sesuai endpoint pengelolaan stok yang sudah dibuat)
export const kelolaStokProdukApi = (produkId, payload) =>
  request(`/${produkId}/stok`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });