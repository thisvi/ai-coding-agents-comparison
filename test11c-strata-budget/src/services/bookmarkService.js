// Servicio: capa de lógica de negocio y validación.

const crypto = require('crypto');
const { ValidationError, NotFoundError } = require('../errors');

class BookmarkService {
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Lista todos los marcadores. Si se passes un `tag`, filtra por esa etiqueta.
   */
  list(tag) {
    const bookmarks = this.repository.load();
    if (tag) {
      return bookmarks.filter((bookmark) => bookmark.tags.includes(tag));
    }
    return bookmarks;
  }

  /**
   * Observe un marcador por id. Si no existe, lanza NotFoundError.
   */
  getById(id) {
    const bookmarks = this.repository.load();
    const bookmark = bookmarks.find((b) => b.id === id);
    if (!bookmark) {
      throw new NotFoundError(`Marcador con id '${id}' no encontrado`);
    }
    return bookmark;
  }

  /**
   * Crea un nuevo marcador validando url y title.
   */
  create({ url, title, tags }) {
    this.validateUrl(url);
    this.validateTitle(title);
    this.validateTags(tags);

    const bookmark = {
      id: crypto.randomUUID(),
      url,
      title,
      tags: Array.isArray(tags) ? tags : [],
      createdAt: new Date().toISOString(),
    };

    const bookmarks = [...this.repository.load(), bookmark];
    this.repository.save(bookmarks);
    return bookmark;
  }

  /**
   * Actualiza un marcador existente validando url y title.
   */
  update(id, { url, title, tags }) {
    const bookmarks = this.repository.load();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundError(`Marcador con id '${id}' no encontrado`);
    }

    this.validateUrl(url);
    this.validateTitle(title);
    this.validateTags(tags);

    bookmarks[index] = {
      ...bookmarks[index],
      url,
      title,
      tags: Array.isArray(tags) ? tags : bookmarks[index].tags,
    };

    this.repository.save(bookmarks);
    return bookmarks[index];
  }

  /**
   * Elimina un marcador por id. Si no existe, lanza NotFoundError.
   */
  remove(id) {
    const bookmarks = this.repository.load();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundError(`Marcador con id '${id}' no encontrado`);
    }

    bookmarks.splice(index, 1);
    this.repository.save(bookmarks);
  }

  // Validaciones internas
  validateUrl(url) {
    try {
      new URL(url);
    } catch {
      throw new ValidationError('url debe ser una URL válida');
    }
  }

  validateTitle(title) {
    if (typeof title !== 'string' || title.trim() === '') {
      throw new ValidationError('title es obligatorio');
    }
  }

  validateTags(tags) {
    if (tags !== undefined && !Array.isArray(tags)) {
      throw new ValidationError('tags debe ser un array de strings');
    }
    if (Array.isArray(tags) && !tags.every((t) => typeof t === 'string')) {
      throw new ValidationError('tags debe ser un array de strings');
    }
  }
}

module.exports = BookmarkService;