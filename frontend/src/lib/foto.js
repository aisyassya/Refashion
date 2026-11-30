// Mengecilkan foto di browser sebelum dikirim, hasilnya selalu JPEG
export async function kecilkanFoto(file, sisiMaks = 1000) {
  let gambar;
  try {
    gambar = await createImageBitmap(file);
  } catch {
    throw new Error('File ini tidak bisa dibaca sebagai gambar. Pilih JPG atau PNG.');
  }
  const skala = Math.min(1, sisiMaks / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);

  const konteks = kanvas.getContext('2d');
  konteks.fillStyle = '#fff';
  konteks.fillRect(0, 0, kanvas.width, kanvas.height);
  konteks.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  return kanvas.toDataURL('image/jpeg', 0.8);
}
