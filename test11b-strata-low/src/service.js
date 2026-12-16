import { BookmarkRepository } from './repository.js';
import { randomUUID } from 'crypto';

export class BookmarkService {
  constructor(repository = new BookmarkRepository()) {
    this.repository = repository;
  }

  validate({ url, title }) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      return { valid: false, message: 'title es obligatorio' };
    }
    if (typeof url !== 'string') {
      return { valid: false, message: 'url debe ser una URL válida' };
    }
    try {
      new URL(url);
      return { valid: true, message: null };
    } catch {
      return { valid: false, message: 'url no es una URL válida' };
    }
  }

  async listAll(tag) {
    const bookmarks = await this.repository.getAll();
    if (tag === undefined) return bookmarks;
    return bookmarks.filter((b) => b.tags.includes(tag));
  }

  async getById(id) {
    return await this.repository.getById(id);
  }

  async create({ url, title, tags = [], createdAt }) {
    const result = this.validate({ url, title });
    if (!result.valid) {
      return { error: result.message };
    }
    const bookmark = {
      id: randomUUID(),
      url,
      title,
      tags: Array.isArray(tags) ? tags : [],
      createdAt: createdAt ?? new Date().toISOString(),
    };
    return await this.repository.create(bookmark);
  }

  async update(id, { url, title, tags = [], createdAt }) {
    const existing = await this.repository.getById(id);
    if (!existing) {
      return { error: 'bookmark no encontrado', status: 404 };
    }
    const result = this.validate({ url, title });
    if (!result.valid) {
      return { error: result.message };
    }
    const updated = {
      id,
      url,
      title,
      tags: Array.isArray(tags) ? tags : existing.tags,
      createdAt: createdAt ?? existing.createdAt,
    };
    return await this.repository.update(id, updated);
  }

  async delete(id) {
    const existing = await this.repository.getById(id);
    if (!existing) {
      return { error: 'bookmark no encontrado', status: 404 };
    }
    await this.repository.delete(id);
    return null;
  }
}
