import app from './src/app.js';

const port = process.env.PORT || 3000;

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API ReFashion berjalan di http://localhost:${port}`);
});
