export function tanganiError(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  res.status(status).json({
    pesan: status < 500 ? error.message : 'Terjadi kesalahan pada server',
  });
}
