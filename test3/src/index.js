import express from 'express';
import bookmarksRoutes from './routes/bookmarksRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON
app.use(express.json());

// Rutas
app.use('/bookmarks', bookmarksRoutes);

// Health check básico
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Iniciar servidor solo si se ejecuta directamente (no en tests)
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
  });
}

export default app;
