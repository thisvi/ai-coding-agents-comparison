const repository = require('./repository');

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

class BookmarkNotFound extends Error {
  constructor(message) {
    super(message);
    this.name = 'BookmarkNotFound';
  }
}

class BookmarkService {
  isValidUrl(url) {
    if (typeof url !== 'string') return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  validate(input) {
    const errors = [];
    if (!input || typeof input !== 'object') {
      errors.push('El cuerpo del request debe ser un objeto.');
    } else {
      if (!input.url || !this.isValidUrl(input.url)) {
        errors.push('La url debe ser una URL válida.');
      }
      if (!input.title || typeof input.title !== 'string' || input.title.trim() === '') {
        errors.push('El título es obligatorio.');
      }
    }
    return errors;
  }

  list(tag) {
    return tag ? repository.filterByTag(tag) : repository.all();
  }

  get(id) {
    const bookmark = repository.findById(id);
    if (!bookmark) {
      throw new BookmarkNotFound(`El marcador con id ${id} no existe.`);
    }
    return bookmark;
  }

  create(input) {
    const errors = this.validate(input);
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }
    const bookmark = {
      id: repository.nextId(),
      url: input.url,
      title: input.title,
      tags: Array.isArray(input.tags) ? input.tags : [],
      createdAt: new Date().toISOString(),
    };
    return repository.add(bookmark);
  }

  update(id, input) {
    const existing = repository.findById(id);
    if (!existing) {
      throw new BookmarkNotFound(`El marcador con id ${id} no existe.`);
    }
    const errors = this.validate(input);
    if (errors.length > 0) {
      throw new ValidationError(errors.join(' '));
    }
    return repository.update(id, {
      url: input.url,
      title: input.title,
      tags: Array.isArray(input.tags) ? input.tags : existing.tags,
      createdAt: existing.createdAt,
    });
  }

  remove(id) {
    const removed = repository.remove(id);
    if (!removed) {
      throw new BookmarkNotFound(`El marcador con id ${id} no existe.`);
    }
    return removed;
  }
}

module.exports = {
  service: new BookmarkService(),
  ValidationError,
  BookmarkNotFound,
};