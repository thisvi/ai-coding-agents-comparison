const express = require('express');
const router = express.Router();
const bookmarksService = require('../services/bookmarks');

/**
 * GET /bookmarks
 * Lista todos los bookmarks. Admite ?tag=xxx para filtrar por etiqueta.
 */
router.get('/', (req, res) => {
  const tag = req.query.tag || null;
  const bookmarks = bookmarksService.getAll({ tag });
  return res.json(bookmarks);
});

/**
 * GET /bookmarks/:id
 * Obtiene un bookmark por su ID.
 */
router.get('/:id', (req, res) => {
  const bookmark = bookmarksService.getById(req.params.id);
  if (!bookmark) {
    return res.status(404).json({ error: 'bookmark no encontrado' });
  }
  return res.json(bookmark);
});

/**
 * POST /bookmarks
 * Crea un nuevo bookmark. Valida url y title.
 */
router.post('/', (req, res) => {
  const result = bookmarksService.createBookmark(req.body);

  if (!result.success) {
    return res.status(400).json({ errors: result.errors });
  }

  return res.status(201).json(result.bookmark);
});

/**
 * PUT /bookmarks/:id
 * Actualiza un bookmark existente.
 */
router.put('/:id', (req, res) => {
  const result = bookmarksService.updateBookmark(req.params.id, req.body);

  if (result === null) {
    return res.status(404).json({ errors: ['bookmark no encontrado'] });
  }

  if (!result.success) {
    return res.status(400).json({ errors: result.errors });
  }

  return res.json(result.bookmark);
});

/**
 * DELETE /bookmarks/:id
 * Elimina un bookmark por su ID.
 */
router.delete('/:id', (req, res) => {
  const result = bookmarksService.removeBookmark(req.params.id);

  if (result === null) {
    return res.status(404).json({ errors: ['bookmark no encontrado'] });
  }

  return res.status(204).send();
});

module.exports = router;
