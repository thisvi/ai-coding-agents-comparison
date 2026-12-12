import bookmarksRepository from '../repositories/bookmarksRepository.js';

/**
 * Servicio de negocio para la gestión de marcadores.
 * Contiene la lógica de validación y orquesta las operaciones del repositorio.
 */
class BookmarksService {
  /**
   * Valida que los datos sean correctos según las reglas de negocio.
   * @param {Object} data - Datos a validar.
   * @returns {Object|null} Objeto con errores o null si es válido.
   */
  #validateBookmarkData(data, isUpdate = false) {
    if (!data || typeof data !== 'object') {
      return { errors: ['Datos inválidos'] };
    }

    const errors = [];

    // Validación de URL (obligatoria siempre en creación)
    if (!isUpdate && !data.url) {
      errors.push('La url es obligatoria');
    } else if (data.url !== undefined) {
      if (typeof data.url !== 'string' || data.url.trim() === '') {
        errors.push('La url proporcionada no es una URL válida');
      } else {
        try {
          new URL(data.url);
        } catch {
          errors.push('La url proporcionada no es una URL válida');
        }
      }
    }

    // Validación de title (obligatorio siempre en creación)
    if (!isUpdate && !data.title) {
      errors.push('El title es obligatorio');
    } else if (data.title !== undefined) {
      if (typeof data.title !== 'string' || data.title.trim() === '') {
        errors.push('El title debe ser una cadena no vacía');
      }
    }

    // Validación de tags si se proporciona
    if (data.tags !== undefined && !Array.isArray(data.tags)) {
      errors.push('Las tags deben ser un array de strings');
    } else if (Array.isArray(data.tags)) {
      for (let i = 0; i < data.tags.length; i++) {
        if (typeof data.tags[i] !== 'string') {
          errors.push(`El tag en la posición ${i} debe ser una cadena`);
          break;
        }
      }
    }

    return errors.length > 0 ? { errors: errors.map((msg) => ({ message: msg })) } : null;
  }

  /**
   * Obtiene todos los bookmarks, opcionalmente filtrados por tag.
   * @param {Object} queryParams - Query params de la petición.
   * @returns {Array} Lista de bookmarks (filtrada si se proporciona tag).
   */
  getAllBookmarks(queryParams) {
    let bookmarks = bookmarksRepository.findAll();

    if (queryParams && queryParams.tag) {
      const tagFilter = queryParams.tag.toLowerCase();
      bookmarks = bookmarks.filter((b) =>
        b.tags.some((t) => t.toLowerCase() === tagFilter)
      );
    }

    return bookmarks;
  }

  /**
   * Obtiene un bookmark por su ID.
   * @param {string} id - ID del bookmark.
   * @returns {Object|null} Bookmark o null.
   */
  getBookmarkById(id) {
    return bookmarksRepository.findById(id);
  }

  /**
   * Crea un nuevo bookmark tras validar los datos.
   * @param {Object} data - Datos del bookmark.
   * @returns {{bookmark: Object, errors: null}|{errors: Array}} Resultado con errores o el bookmark creado.
   */
  createBookmark(data) {
    const validation = this.#validateBookmarkData(data, false);
    if (validation) return { errors: validation.errors };

    const bookmark = bookmarksRepository.create(data);
    return { bookmark, errors: null };
  }

  /**
   * Actualiza un bookmark existente.
   * @param {string} id - ID del bookmark.
   * @param {Object} data - Datos a actualizar.
   * @returns {{bookmark: Object, errors: null}|{errors: Array}} Resultado.
   */
  updateBookmark(id, data) {
    const exists = bookmarksRepository.findById(id);
    if (!exists) return { errors: [{ message: `Bookmark con id '${id}' no encontrado` }] };

    // Validación parcial para actualización (fields son opcionales)
    const validation = this.#validateBookmarkData(data, true);
    if (validation) return { errors: validation.errors };

    const updated = bookmarksRepository.update(id, data);
    if (!updated) {
      return { errors: [{ message: `Bookmark con id '${id}' no encontrado` }] };
    }
    return { bookmark: updated, errors: null };
  }

  /**
   * Elimina un bookmark por su ID.
   * @param {string} id - ID del bookmark.
   * @returns {{success: boolean, errors: Array}} Resultado.
   */
  deleteBookmark(id) {
    const exists = bookmarksRepository.findById(id);
    if (!exists) {
      return { success: false, errors: [{ message: `Bookmark con id '${id}' no encontrado` }] };
    }

    const result = bookmarksRepository.delete(id);
    return { success: result, errors: null };
  }
}

export default new BookmarksService();
