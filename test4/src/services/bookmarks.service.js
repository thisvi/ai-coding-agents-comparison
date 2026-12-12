import { randomUUID } from 'node:crypto';
import { HttpError } from '../errors.js';
import * as bookmarksRepository from '../repositories/bookmarks.repository.js';

function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

// Validates the request payload and returns a normalized bookmark shape.
// Throws HttpError(400) when any field is invalid.
function normalizePayload(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }

  const { url, title, tags } = payload;

  if (typeof title !== 'string' || title.trim() === '') {
    throw new HttpError(400, 'The "title" field is required and must be a non-empty string');
  }

  if (typeof url !== 'string' || !isValidUrl(url)) {
    throw new HttpError(400, 'The "url" field must be a valid URL');
  }

  if (tags !== undefined && (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string'))) {
    throw new HttpError(400, 'The "tags" field must be an array of strings');
  }

  return { url, title: title.trim(), tags: tags ?? [] };
}

function notFound(id) {
  return new HttpError(404, `Bookmark with id "${id}" was not found`);
}

export async function listBookmarks({ tag } = {}) {
  const bookmarks = await bookmarksRepository.findAll();

  if (!tag) {
    return bookmarks;
  }

  return bookmarks.filter((bookmark) => bookmark.tags.includes(tag));
}

export async function getBookmark(id) {
  const bookmark = await bookmarksRepository.findById(id);

  if (!bookmark) {
    throw notFound(id);
  }

  return bookmark;
}

export async function createBookmark(payload) {
  const data = normalizePayload(payload);
  const bookmark = {
    id: randomUUID(),
    ...data,
    createdAt: new Date().toISOString(),
  };

  return bookmarksRepository.insert(bookmark);
}

export async function updateBookmark(id, payload) {
  const data = normalizePayload(payload);
  const updated = await bookmarksRepository.update(id, data);

  if (!updated) {
    throw notFound(id);
  }

  return updated;
}

export async function deleteBookmark(id) {
  const removed = await bookmarksRepository.remove(id);

  if (!removed) {
    throw notFound(id);
  }

  return removed;
}
