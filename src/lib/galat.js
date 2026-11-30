export function galat(status, pesan) {
  return Object.assign(new Error(pesan), { status });
}
