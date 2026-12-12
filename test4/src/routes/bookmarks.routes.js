import { Router } from 'express';
import * as bookmarksService from '../services/bookmarks.service.js';

const router = Router();

router.get('/', async (req, res) => {
  const bookmarks = await bookmarksService.listBookmarks({ tag: req.query.tag });
  res.json(bookmarks);
});

router.get('/:id', async (req, res) => {
  const bookmark = await bookmarksService.getBookmark(req.params.id);
  res.json(bookmark);
});

router.post('/', async (req, res) => {
  const bookmark = await bookmarksService.createBookmark(req.body);
  res.status(201).json(bookmark);
});

router.put('/:id', async (req, res) => {
  const bookmark = await bookmarksService.updateBookmark(req.params.id, req.body);
  res.json(bookmark);
});

router.delete('/:id', async (req, res) => {
  await bookmarksService.deleteBookmark(req.params.id);
  res.status(204).end();
});

export default router;
