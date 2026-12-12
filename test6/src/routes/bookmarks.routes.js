import express from 'express';
import * as service from '../services/bookmarks.service.js';

const router = express.Router();

/** GET /bookmarks - List all bookmarks (supports ?tag=xxx) */
router.get('/', async (req, res) => {
  try {
    const tag = req.query.tag || null;
    const bookmarks = await service.getAll(tag);
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** GET /bookmarks/:id - Get a single bookmark by id */
router.get('/:id', async (req, res) => {
  try {
    const bookmark = await service.getById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json(bookmark);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** POST /bookmarks - Create a new bookmark */
router.post('/', async (req, res) => {
  try {
    const bookmark = await service.create(req.body);
    res.status(201).json(bookmark);
  } catch (err) {
    if (err.message === 'Invalid URL' || err.message === 'Title is required') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

/** PUT /bookmarks/:id - Update an existing bookmark */
router.put('/:id', async (req, res) => {
  try {
    const bookmark = await service.update(req.params.id, req.body);
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json(bookmark);
  } catch (err) {
    if (err.message === 'Invalid URL' || err.message === 'Title is required') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

/** DELETE /bookmarks/:id - Delete a bookmark */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await service.deleteById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json({ message: 'Bookmark deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
