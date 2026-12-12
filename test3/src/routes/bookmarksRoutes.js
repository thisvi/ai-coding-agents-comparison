import { Router } from 'express';
import bookmarksService from '../services/bookmarksService.js';

const router = Router();

/**
 * GET /bookmarks
 * Lista todos los bookmarks, opcionalmente filtrados por tag (?tag=xxx).
 */
router.get('/', (req, res) => {
  try {
    const bookmarks = bookmarksService.getAllBookmarks(req.query);
    return res.json(bookmarks);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

/**
 * GET /bookmarks/:id
 * Obtiene un bookmark específico por su ID.
 */
router.get('/:id', (req, res) => {
  try {
    const bookmark = bookmarksService.getBookmarkById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ error: `Bookmark con id '${req.params.id}' no encontrado` });
    }
    return res.json(bookmark);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

/**
 * POST /bookmarks
 * Crea un nuevo bookmark. Valida url y title.
 */
router.post('/', (req, res) => {
  try {
    const { bookmark, errors } = bookmarksService.createBookmark(req.body);
    if (errors) {
      return res.status(400).json({ errors });
    }
    return res.status(201).json(bookmark);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

/**
 * PUT /bookmarks/:id
 * Actualiza un bookmark existente.
 */
router.put('/:id', (req, res) => {
  try {
    console.log('[PUT DEBUG] body:', JSON.stringify(req.body));
    const result = bookmarksService.updateBookmark(req.params.id, req.body);
    console.log('[PUT DEBUG] result:', JSON.stringify(result));
    if (result.errors) {
      if (result.errors.some((e) => e.message.includes('no encontrado'))) {
        return res.status(404).json({ errors: result.errors });
      }
      return res.status(400).json({ errors: result.errors });
    }
    return res.json(result.bookmark);
  } catch (error) {
    console.error('[PUT DEBUG] caught:', error.message, error.stack);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

/**
 * DELETE /bookmarks/:id
 * Elimina un bookmark por su ID.
 */
router.delete('/:id', (req, res) => {
  try {
    const result = bookmarksService.deleteBookmark(req.params.id);
    if (!result.success) {
      return res.status(404).json({ errors: result.errors });
    }
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;
