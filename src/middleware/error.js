export function tanganiError(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  let pesan = status < 500 ? error.message : 'Terjadi kesalahan pada server';
  if (error.type === 'entity.too.large') pesan = 'Ukuran foto terlalu besar';
  res.status(status).json({ pesan });
}
