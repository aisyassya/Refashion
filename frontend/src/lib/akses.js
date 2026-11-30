// Menentukan boleh tidaknya sebuah halaman dibuka.
// Ini hanya untuk tampilan; keamanan data tetap dijaga middleware di server.
export function periksaAkses(tujuan, pengguna) {
  const { wajibMasuk, peran, khususTamu } = tujuan.meta;

  if ((wajibMasuk || peran) && !pengguna) {
    return { path: '/masuk', query: { lanjut: tujuan.fullPath } };
  }
  if (peran && pengguna.peran !== peran) return { path: '/akses-ditolak' };
  if (khususTamu && pengguna) return { path: `/dashboard/${pengguna.peran}` };
  return true;
}
