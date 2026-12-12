const express = require('express');
const router = express.Router();
const bookmarksService = require('../services/bookmarksService');

// GET /bookmarks - list all (with optional ?tag=xxx filter)
router.get('/', async (req, res) => {
  try {
    let bookmarks = await bookmarksService.getAll();

    // Filter by tag if provided
    const tag = req.query.tag;
    if (tag) {
      bookmarks = bookmarks.filter(b =>
        Array.isArray(b.tags) && b.tags.includes(tag)
      );
    }

    return res.json(bookmarks);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /bookmarks/:id - get by id
router.get('/:id', async (req, res) => {
  try {
    const bookmark = await bookmarksService.getById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    return res.json(bookmark);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /bookmarks - create new
router.post('/', async (req, res) => {
  try {
    const result = await bookmarksService.create(req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.errors });
    }
    return res.status(201).json(result.bookmark);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /bookmarks/:id - update
router.put('/:id', async (req, res) => {
  try {
    const result = await bookmarksService.update(req.params.id, req.body);
    if (!result.success) {
      if (result.notFound) {
        return res.status(404).json({ error: 'Bookmark not found' });
      }
      return res.status(400).json({ errors: result.errors });
    }
    return res.json(result.bookmark);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /bookmarks/:id - delete
router.delete('/:id', async (req, res) => {
  try {
    const result = await bookmarksService.remove(req.params.id);
    if (!result.success) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    return res.json({ message: 'Bookmark deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
