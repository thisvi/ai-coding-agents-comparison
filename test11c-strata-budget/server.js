// Punto de entrada: arranca el servidor HTTP.

const createApp = require('./src/app');

const app = createApp();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor de marcadores escuchando en puerto ${PORT}`);
});