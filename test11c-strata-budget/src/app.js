// Aplicación Express: monta el JSON parsing y las rutas de marcadores.

const express = require('express');
const BookmarkRepository = require('./repositories/bookmarkRepository');
const BookmarkService = require('./services/bookmarkService');
const createBookmarkRouter = require('./routes/bookmarks');

/**
 * Crea la app Express. Por defecto usa el repositorio con
 * fichero data/bookmarks.json.
 */
function createApp(repository = new BookmarkRepository()) {
  const app = express();
  app.use(express.json());

  const service = new BookmarkService(repository);
  app.use('/bookmarks', createBookmarkRouter(service));

  return app;
}

module.exports = createApp;