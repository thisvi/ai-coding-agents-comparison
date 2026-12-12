const express = require('express');

function createBookmarksRouter(service) {
  const router = express.Router();

  router.get('/', async (req, res, next) => {
    try {
      const bookmarks = await service.list(req.query.tag);
      res.json(bookmarks);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const bookmark = await service.getById(req.params.id);
      res.json(bookmark);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const bookmark = await service.create(req.body);
      res.status(201).json(bookmark);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const bookmark = await service.update(req.params.id, req.body);
      res.json(bookmark);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      await service.remove(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = createBookmarksRouter;
module.exports.createBookmarksRouter = createBookmarksRouter;
