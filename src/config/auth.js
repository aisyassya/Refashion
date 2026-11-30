const rahasia = process.env.JWT_SECRET;

if (!rahasia || rahasia.length < 32) {
  throw new Error('JWT_SECRET di .env belum diisi atau kurang dari 32 karakter');
}

export const JWT_SECRET = rahasia;
export const MASA_BERLAKU = '1d';
