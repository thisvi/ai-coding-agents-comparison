import { Router } from 'express';

export function createBookmarkRoutes(service) {
  const router = Router();

  const handleError = (err, res) => {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Error interno del servidor' });
  };

  router.get('/', async (req, res) => {
    try {
      const bookmarks = await service.list(req.query.tag);
      res.json(bookmarks);
    } catch (err) {
      handleError(err, res);
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const bookmark = await service.getById(req.params.id);
      res.json(bookmark);
    } catch (err) {
      handleError(err, res);
    }
  });

  router.post('/', async (req, res) => {
    try {
      const bookmark = await service.create(req.body);
      res.status(201).json(bookmark);
    } catch (err) {
      handleError(err, res);
    }
  });

  router.put('/:id', async (req, res) => {
    try {
      const bookmark = await service.update(req.params.id, req.body);
      res.json(bookmark);
    } catch (err) {
      handleError(err, res);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      await service.delete(req.params.id);
      res.status(204).send();
    } catch (err) {
      handleError(err, res);
    }
  });

  return router;
}
