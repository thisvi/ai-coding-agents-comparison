// Rutas: capa HTTP. Delegan en el servicio y mapean sus errores a códigos HTTP.

const express = require('express');
const { NotFoundError, ValidationError } = require('../errors');

function createBookmarkRouter(service) {
  const router = express.Router();

  // GET /bookmarks — lista todos los marcadores (soporta ?tag=xxx)
  router.get('/', (req, res) => {
    try {
      const bookmarks = service.list(req.query.tag);
      res.status(200).json(bookmarks);
    } catch (err) {
      handleErr(res, err);
    }
  });

  // GET /bookmarks/:id
  router.get('/:id', (req, res) => {
    try {
      const bookmark = service.getById(req.params.id);
      res.status(200).json(bookmark);
    } catch (err) {
      handleErr(res, err);
    }
  });

  // POST /bookmarks
  router.post('/', (req, res) => {
    try {
      const bookmark = service.create(req.body);
      res.status(201).json(bookmark);
    } catch (err) {
      handleErr(res, err);
    }
  });

  // PUT /bookmarks/:id
  router.put('/:id', (req, res) => {
    try {
      const bookmark = service.update(req.params.id, req.body);
      res.status(200).json(bookmark);
    } catch (err) {
      handleErr(res, err);
    }
  });

  // DELETE /bookmarks/:id
  router.delete('/:id', (req, res) => {
    try {
      service.remove(req.params.id);
      res.status(204).end();
    } catch (err) {
      handleErr(res, err);
    }
  });

  return router;
}

// Mapea los errores del servicio a respuestas HTTP.
function handleErr(res, err) {
  if (err instanceof NotFoundError || err instanceof ValidationError) {
    res.status(err.status).json({ error: err.message });
  } else {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = createBookmarkRouter;