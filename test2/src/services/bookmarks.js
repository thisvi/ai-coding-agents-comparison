const bookmarksRepo = require('../repositories/bookmarks');

/**
 * Verificar si una cadena es una URL válida.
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
 * Obtener todos los bookmarks, opcionalmente filtrados por tag.
 */
function getAll({ tag } = {}) {
  let bookmarks = bookmarksRepo.findAll();
  if (tag) {
    bookmarks = bookmarks.filter(
      (b) => b.tags && b.tags.includes(tag)
    );
  }
  return bookmarks;
}

/**
 * Obtener un bookmark por su ID.
 */
function getById(id) {
  return bookmarksRepo.findById(id);
}

/**
 * Crear un nuevo bookmark con validación.
 * Retorna { success: true, bookmark } o { success: false, errors: [...] }.
 */
function createBookmark(data) {
  const errors = [];

  if (
    !data.title ||
    typeof data.title !== 'string' ||
    data.title.trim() === ''
  ) {
    errors.push('title es obligatorio');
  }

  if (!data.url || !isValidUrl(data.url)) {
    errors.push('url debe ser una URL válida');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const bookmark = {
    id: String(Date.now()),
    url: data.url,
    title: data.title.trim(),
    tags: Array.isArray(data.tags) ? data.tags : [],
    createdAt: new Date().toISOString(),
  };

  return { success: true, bookmark: bookmarksRepo.create(bookmark) };
}

/**
 * Actualizar un bookmark existente con validación.
 * Retorna:
 *   null                          → no encontrado (la ruta responde 404)
 *   { success: false, errors }    → error de validación (la ruta responde 400)
 *   { success: true, bookmark }   → éxito
 */
function updateBookmark(id, data) {
  const existing = bookmarksRepo.findById(id);
  if (!existing) return null;

  const updates = {};
  const errors = [];

  if (data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim() === '') {
      errors.push('title es obligatorio');
    } else {
      updates.title = data.title.trim();
    }
  }

  if (data.url !== undefined) {
    if (!isValidUrl(data.url)) {
      errors.push('url debe ser una URL válida');
    } else {
      updates.url = data.url;
    }
  }

  if (data.tags !== undefined) {
    if (Array.isArray(data.tags)) {
      updates.tags = data.tags;
    } else {
      errors.push('tags debe ser un array');
    }
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const updated = bookmarksRepo.update(id, updates);
  return { success: true, bookmark: updated };
}

/**
 * Eliminar un bookmark por su ID.
 * Retorna null si no existe (la ruta responde 404), o { success: true } si se borró.
 */
function removeBookmark(id) {
  const existing = bookmarksRepo.findById(id);
  if (!existing) return null;
  bookmarksRepo.remove(id);
  return { success: true };
}

module.exports = {
  getAll,
  getById,
  createBookmark,
  updateBookmark,
  removeBookmark,
};
