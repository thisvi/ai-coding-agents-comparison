import { Router } from 'express';
import { bookmarkService } from '../services/bookmarkService.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    const { tag } = req.query;
    const bookmarks = bookmarkService.getAll(tag);
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const bookmark = bookmarkService.getById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json(bookmark);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const bookmark = bookmarkService.create(req.body);
    res.status(201).json(bookmark);
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const bookmark = bookmarkService.update(req.params.id, req.body);
    res.json(bookmark);
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    if (err.status === 404) {
      return res.status(404).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    bookmarkService.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;