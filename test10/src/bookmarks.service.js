const fs = require('fs').promises;
const path = require('path');
const repository = require('./bookmarks.repository');
const DATA_FILE = path.join(__dirname, '..', 'data', 'bookmarks.json');

async function getAll() {
  return repository.findAll();
}

async function getById(id) {
  const bookmarks = await getAll();
  const bookmark = bookmarks.find(b => b.id === id);
  if (!bookmark) {
    const err = new Error('Bookmark not found');
    err.status = 404;
    throw err;
  }
  return bookmark;
}

async function getByTag(tag) {
  const bookmarks = await getAll();
  if (!tag) return bookmarks;
  return bookmarks.filter(b => b.tags?.includes(tag));
}

async function validateBookmark(body) {
  if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
    const err = new Error('Title is required');
    err.status = 400;
    throw err;
  }
  if (!body.url) {
    const err = new Error('URL is required');
    err.status = 400;
    throw err;
  }
  try {
    new URL(body.url);
  } catch (_) {
    const err = new Error('Invalid URL');
    err.status = 400;
    throw err;
  }
  if (body.tags && !Array.isArray(body.tags)) {
    const err = new Error('Tags must be an array');
    err.status = 400;
    throw err;
  }
}

async function createBookmark(data) {
  await validateBookmark(data);
  const bookmarks = await repository.findAll();
  const newBookmark = {
    id: require('crypto').randomUUID().slice(0, 8),
    title: data.title,
    url: data.url,
    tags: data.tags || [],
    createdAt: new Date().toISOString(),
  };
  bookmarks.push(newBookmark);
  await repository.save(bookmarks);
  return newBookmark;
}

async function updateBookmark(id, data) {
  await validateBookmark(data);
  const bookmarks = await repository.findAll();
  const index = bookmarks.findIndex(b => b.id === id);
  if (index === -1) {
    const err = new Error('Bookmark not found');
    err.status = 404;
    throw err;
  }
  const existing = bookmarks[index];
  const updated = {
    ...existing,
    ...data,
    title: data.title,
    url: data.url,
    tags: data.tags || existing.tags,
    createdAt: existing.createdAt,
  };
  bookmarks[index] = updated;
  await repository.save(bookmarks);
  return updated;
}

async function deleteBookmark(id) {
  const bookmarks = await repository.findAll();
  const index = bookmarks.findIndex(b => b.id === id);
  if (index === -1) {
    const err = new Error('Bookmark not found');
    err.status = 404;
    throw err;
  }
  bookmarks.splice(index, 1);
  await repository.save(bookmarks);
}

module.exports = {
  getAll,
  getById,
  getByTag,
  createBookmark,
  updateBookmark,
  deleteBookmark,
};