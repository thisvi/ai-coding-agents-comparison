import { randomUUID } from 'node:crypto';
import * as repo from '../repository/bookmarks.repository.js';

/**
 * Validate that a string is a valid URL.
 */
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get all bookmarks. Optionally filter by tag.
 */
async function getAll(tag) {
  const bookmarks = await repo.findAll();
  if (tag) {
    return bookmarks.filter((b) => b.tags.includes(tag));
  }
  return bookmarks;
}

/**
 * Get a single bookmark by id.
 */
async function getById(id) {
  const bookmarks = await repo.findAll();
  return bookmarks.find((b) => b.id === id) ?? null;
}

/**
 * Create a new bookmark.
 * @throws Error if url is invalid or title is missing/empty.
 */
async function create({ url, title, tags }) {
  if (!url || !isValidUrl(url)) {
    throw new Error('Invalid URL');
  }
  if (!title || title.trim() === '') {
    throw new Error('Title is required');
  }

  const bookmark = {
    id: randomUUID(),
    url,
    title: title.trim(),
    tags: Array.isArray(tags) ? tags : [],
    createdAt: new Date().toISOString(),
  };

  const bookmarks = await repo.findAll();
  bookmarks.push(bookmark);
  await repo.saveAll(bookmarks);

  return bookmark;
}

/**
 * Update an existing bookmark.
 * @throws Error if url is invalid or title is missing/empty.
 */
async function update(id, { url, title, tags }) {
  const bookmarks = await repo.findAll();
  const index = bookmarks.findIndex((b) => b.id === id);
  if (index === -1) {
    return null;
  }

  // Validate only the fields that are provided
  if (url !== undefined && !isValidUrl(url)) {
    throw new Error('Invalid URL');
  }
  if (title !== undefined && title.trim() === '') {
    throw new Error('Title is required');
  }

  const updated = {
    ...bookmarks[index],
    url: url ?? bookmarks[index].url,
    title: title?.trim() ?? bookmarks[index].title,
    tags: tags ?? bookmarks[index].tags,
    updatedAt: new Date().toISOString(),
  };

  bookmarks.splice(index, 1, updated);
  await repo.saveAll(bookmarks);

  return updated;
}

/**
 * Delete a bookmark by id. Returns true if deleted, false otherwise.
 */
async function deleteById(id) {
  const bookmarks = await repo.findAll();
  const filtered = bookmarks.filter((b) => b.id !== id);
  if (filtered.length === bookmarks.length) {
    return false;
  }
  await repo.saveAll(filtered);
  return true;
}

export { getAll, getById, create, update, deleteById };
