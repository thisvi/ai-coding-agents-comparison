const express = require('express');
const bookmarksRoutes = require('./routes/bookmarks');

const app = express();

app.use(express.json());
app.use('/bookmarks', bookmarksRoutes);

module.exports = app;

// Si se ejecuta directamente, arrancar el servidor
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}
