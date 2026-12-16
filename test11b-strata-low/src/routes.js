import express from 'express';
import { BookmarkService } from './service.js';

export function createRouter(service = new BookmarkService()) {
  const router = express.Router();

  router.get('/bookmarks', async (req, res) => {
    try {
      const tag = req.query.tag;
      const bookmarks = await service.listAll(tag);
      res.json(bookmarks);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/bookmarks/:id', async (req, res) => {
    try {
      const bookmark = await service.getById(req.params.id);
      if (!bookmark) {
        return res.status(404).json({ error: 'bookmark no encontrado' });
      }
      res.json(bookmark);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/bookmarks', async (req, res) => {
    try {
      const result = await service.create(req.body);
      if (result.error) {
        return res.status(400).json({ error: result.error });
      }
      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put('/bookmarks/:id', async (req, res) => {
    try {
      const result = await service.update(req.params.id, req.body);
      if (result.status === 404) {
        return res.status(404).json({ error: result.error });
      }
      if (result.error) {
        return res.status(400).json({ error: result.error });
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.delete('/bookmarks/:id', async (req, res) => {
    try {
      const result = await service.delete(req.params.id);
      if (result && result.error) {
        return res.status(404).json({ error: result.error });
      }
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
