import { randomUUID } from 'node:crypto';

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validateBookmark(body) {
  if (!body || typeof body !== 'object') {
    throw httpError(400, 'El cuerpo de la petición es obligatorio');
  }

  const { url, title, tags } = body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw httpError(400, 'El título (title) es obligatorio');
  }

  if (!url || typeof url !== 'string' || !url.trim()) {
    throw httpError(400, 'La URL (url) es obligatoria');
  }

  try {
    new URL(url);
  } catch {
    throw httpError(400, 'La URL (url) no es una URL válida');
  }

  if (tags !== undefined && (!Array.isArray(tags) || tags.some((t) => typeof t !== 'string'))) {
    throw httpError(400, 'Las etiquetas (tags) deben ser un array de strings');
  }

  return {
    url,
    title,
    tags: tags ?? [],
  };
}

export class BookmarkService {
  constructor(repository) {
    this.repository = repository;
  }

  async list(tag) {
    return this.repository.getAll(tag);
  }

  async getById(id) {
    const bookmark = await this.repository.getById(id);
    if (!bookmark) {
      throw httpError(404, 'Marcador no encontrado');
    }
    return bookmark;
  }

  async create(body) {
    const data = validateBookmark(body);
    const bookmark = {
      id: randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    return this.repository.create(bookmark);
  }

  async update(id, body) {
    const data = validateBookmark(body);
    const updated = await this.repository.update(id, data);
    if (!updated) {
      throw httpError(404, 'Marcador no encontrado');
    }
    return updated;
  }

  async delete(id) {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw httpError(404, 'Marcador no encontrado');
    }
  }
}
