import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.resolve(__dirname, '../../data/bookmarks.json');

/**
 * Repositorio para la gestión de marcadores con persistencia en fichero JSON.
 */
class BookmarksRepository {
  /**
   * Lee el fichero de datos y devuelve el array de bookmarks.
   * Si no existe, inicializa un array vacío.
   */
  #read() {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (err) {
      if (err.code === 'ENOENT') {
        // Fichero no existe, inicializar
        this.#write([]);
        return [];
      }
      throw err;
    }
  }

  /**
   * Escribe el array de bookmarks en el fichero JSON.
   */
  #write(bookmarks) {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
  }

  /**
   * Obtiene todos los bookmarks.
   */
  findAll() {
    return this.#read();
  }

  /**
   * Busca un bookmark por su ID.
   * @returns {Object|null}
   */
  findById(id) {
    const bookmarks = this.#read();
    return bookmarks.find((b) => b.id === id) || null;
  }

  /**
   * Crea un nuevo bookmark y lo persiste.
   * @param {Object} bookmarkData - Datos del bookmark a crear.
   * @returns {Object} Bookmark creado.
   */
  create(bookmarkData) {
    const bookmarks = this.#read();
    const newBookmark = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      url: bookmarkData.url,
      title: bookmarkData.title,
      tags: Array.isArray(bookmarkData.tags) ? bookmarkData.tags : [],
      createdAt: new Date().toISOString(),
    };
    bookmarks.push(newBookmark);
    this.#write(bookmarks);
    return newBookmark;
  }

  /**
   * Actualiza un bookmark existente por su ID.
   * @param {string} id - ID del bookmark a actualizar.
   * @param {Object} updates - Campos a actualizar.
   * @returns {Object|null} Bookmark actualizado o null si no existe.
   */
  update(id, updates) {
    const bookmarks = this.#read();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return null;

    // Actualizar solo los campos permitidos
    if (updates.url !== undefined) bookmarks[index].url = updates.url;
    if (updates.title !== undefined) bookmarks[index].title = updates.title;
    if (updates.tags !== undefined) bookmarks[index].tags = updates.tags;

    this.#write(bookmarks);
    return bookmarks[index];
  }

  /**
   * Elimina un bookmark por su ID.
   * @param {string} id - ID del bookmark a eliminar.
   * @returns {boolean} True si se eliminó, false si no existía.
   */
  delete(id) {
    const bookmarks = this.#read();
    const filtered = bookmarks.filter((b) => b.id !== id);
    if (filtered.length === bookmarks.length) return false;
    this.#write(filtered);
    return true;
  }

  /**
   * Inicializa el fichero de datos con un array vacío si no existe.
   */
  initialize() {
    try {
      fs.readFileSync(DATA_FILE, 'utf-8');
    } catch (err) {
      this.#write([]);
    }
  }
}

export default new BookmarksRepository();
