const bookmarksRepository = require('../repository/bookmarksRepository');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function validateBookmark(data) {
  const errors = [];

  if (!data.title || String(data.title).trim() === '') {
    errors.push('title is required');
  }

  if (data.url === undefined || data.url === null || String(data.url).trim() === '') {
    errors.push('url is required');
  } else {
    try {
      new URL(String(data.url));
    } catch (err) {
      errors.push('url must be a valid URL');
    }
  }

  return errors;
}

function getAll() {
  return bookmarksRepository.findAll();
}

function getById(id) {
  return bookmarksRepository.findById(id);
}

function create(data) {
  const errors = validateBookmark(data);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  const bookmark = {
    id: generateId(),
    url: data.url,
    title: data.title,
    tags: Array.isArray(data.tags) ? data.tags : [],
    createdAt: new Date().toISOString()
  };

  bookmarksRepository.create(bookmark);
  return { success: true, bookmark };
}

function update(id, data) {
  // Check existence first (404 before validation error)
  const existing = bookmarksRepository.findById(id);
  if (!existing) {
    return { success: false, notFound: true };
  }

  const errors = validateBookmark(data);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  const updated = {
    ...existing,
    url: data.url !== undefined ? data.url : existing.url,
    title: data.title !== undefined ? data.title : existing.title,
    tags: data.tags !== undefined ? data.tags : existing.tags
  };

  const result = bookmarksRepository.update(id, updated);
  return { success: true, bookmark: result };
}

function remove(id) {
  const existing = bookmarksRepository.findById(id);
  if (!existing) {
    return { success: false, notFound: true };
  }
  bookmarksRepository.remove(id);
  return { success: true };
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  validateBookmark
};
