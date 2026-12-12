import express from 'express';
import { BookmarkRepository } from './bookmarkRepository.js';
import { BookmarkService } from './bookmarkService.js';
import { createBookmarkRoutes } from './bookmarkRoutes.js';

export function createApp(filePath) {
  const app = express();
  app.use(express.json());

  const repository = new BookmarkRepository(filePath);
  const service = new BookmarkService(repository);

  app.use('/bookmarks', createBookmarkRoutes(service));

  // Manejo de JSON inválido y errores no controlados
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
    }
    return res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
  });

  return app;
}

export default createApp();
