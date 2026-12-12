const express = require('express');
const router = express.Router();
const bookmarksService = require('./bookmarks.service');

router.get('/', async (req, res) => {
  const { tag } = req.query;
  if (tag) {
    const result = await bookmarksService.getByTag(tag);
    res.json(result);
  } else {
    const result = await bookmarksService.getAll();
    res.json(result);
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await bookmarksService.getById(id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 404).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const result = await bookmarksService.createBookmark(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const result = await bookmarksService.updateBookmark(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await bookmarksService.deleteBookmark(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(err.status || 404).json({ message: err.message });
  }
});

module.exports = router;