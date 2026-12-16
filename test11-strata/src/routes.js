const express = require('express');
const { service, ValidationError, BookmarkNotFound } = require('./service');

const router = express.Router();

router.get('/bookmarks', (req, res) => {
  const tag = req.query.tag;
  const bookmarks = service.list(tag);
  res.status(200).json(bookmarks);
});

router.get('/bookmarks/:id', (req, res) => {
  try {
    const bookmark = service.get(req.params.id);
    res.status(200).json(bookmark);
  } catch (error) {
    if (error instanceof BookmarkNotFound) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

router.post('/bookmarks', (req, res) => {
  try {
    const bookmark = service.create(req.body);
    res.status(201).json(bookmark);
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

router.put('/bookmarks/:id', (req, res) => {
  try {
    const bookmark = service.update(req.params.id, req.body);
    res.status(200).json(bookmark);
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof BookmarkNotFound) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

router.delete('/bookmarks/:id', (req, res) => {
  try {
    const removed = service.remove(req.params.id);
    res.status(200).json({ deleted: removed });
  } catch (error) {
    if (error instanceof BookmarkNotFound) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;