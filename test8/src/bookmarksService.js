const { randomUUID } = require('node:crypto');

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

class NotFoundError extends Error {
  constructor(message = 'Bookmark not found') {
    super(message);
    this.name = 'NotFoundError';
    this.status = 404;
  }
}

function validateBookmark(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  const { url, title, tags } = data;

  if (title === undefined || title === null || typeof title !== 'string' || title.trim() === '') {
    throw new ValidationError('title is required');
  }

  if (url === undefined || url === null || typeof url !== 'string' || url.trim() === '') {
    throw new ValidationError('url is required');
  }

  try {
    new URL(url.trim());
  } catch {
    throw new ValidationError('url must be a valid URL');
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string')) {
      throw new ValidationError('tags must be an array of strings');
    }
  }

  return {
    url: url.trim(),
    title: title.trim(),
    tags: tags === undefined ? [] : [...tags],
  };
}

class BookmarksService {
  constructor(repository) {
    this.repository = repository;
  }

  async list(tag) {
    const bookmarks = await this.repository.getAll();
    if (tag === undefined) {
      return bookmarks;
    }
    return bookmarks.filter(
      (bookmark) => Array.isArray(bookmark.tags) && bookmark.tags.includes(tag),
    );
  }

  async getById(id) {
    const bookmark = await this.repository.getById(id);
    if (!bookmark) {
      throw new NotFoundError();
    }
    return bookmark;
  }

  async create(data) {
    const validated = validateBookmark(data);
    const bookmark = {
      id: randomUUID(),
      url: validated.url,
      title: validated.title,
      tags: validated.tags,
      createdAt: new Date().toISOString(),
    };
    return this.repository.create(bookmark);
  }

  async update(id, data) {
    const validated = validateBookmark(data);
    const existing = await this.repository.getById(id);
    if (!existing) {
      throw new NotFoundError();
    }
    return this.repository.update(id, validated);
  }

  async remove(id) {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError();
    }
    return deleted;
  }
}

module.exports = BookmarksService;
module.exports.BookmarksService = BookmarksService;
module.exports.ValidationError = ValidationError;
module.exports.NotFoundError = NotFoundError;
module.exports.validateBookmark = validateBookmark;
