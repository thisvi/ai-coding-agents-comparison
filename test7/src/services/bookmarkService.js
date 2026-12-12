import { bookmarkRepository } from '../repositories/bookmarkRepository.js';

function generateId() {
  return crypto.randomUUID();
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function validateBookmark(data) {
  const errors = [];
  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('title is required');
  }
  if (!data.url || typeof data.url !== 'string' || !isValidUrl(data.url)) {
    errors.push('url must be a valid URL');
  }
  if (data.tags !== undefined && (!Array.isArray(data.tags) || !data.tags.every(t => typeof t === 'string'))) {
    errors.push('tags must be an array of strings');
  }
  return errors;
}

export const bookmarkService = {
  getAll(tag) {
    if (tag) {
      return bookmarkRepository.findByTag(tag);
    }
    return bookmarkRepository.findAll();
  },

  getById(id) {
    return bookmarkRepository.findById(id);
  },

  create(data) {
    const errors = validateBookmark(data);
    if (errors.length > 0) {
      const error = new Error(errors.join('; '));
      error.status = 400;
      throw error;
    }
    const bookmark = {
      id: generateId(),
      url: data.url,
      title: data.title.trim(),
      tags: data.tags || [],
      createdAt: new Date().toISOString()
    };
    return bookmarkRepository.create(bookmark);
  },

  update(id, data) {
    const existing = bookmarkRepository.findById(id);
    if (!existing) {
      const error = new Error('Bookmark not found');
      error.status = 404;
      throw error;
    }
    const errors = validateBookmark(data);
    if (errors.length > 0) {
      const error = new Error(errors.join('; '));
      error.status = 400;
      throw error;
    }
    const updated = {
      ...existing,
      url: data.url,
      title: data.title.trim(),
      tags: data.tags || [],
    };
    return bookmarkRepository.update(id, updated);
  },

  delete(id) {
    const existing = bookmarkRepository.findById(id);
    if (!existing) {
      const error = new Error('Bookmark not found');
      error.status = 404;
      throw error;
    }
    return bookmarkRepository.delete(id);
  }
};