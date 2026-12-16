// Repositorio: capa de persistencia en un fichero JSON (sin base de datos).

const fs = require('fs');
const path = require('path');

const DEFAULT_FILE = path.join(__dirname, '..', '..', 'data', 'bookmarks.json');

class BookmarkRepository {
  constructor(filePath = DEFAULT_FILE) {
    this.filePath = filePath;
  }

  /**
   * Lee el fichero de persistencia y devuelve la lista de marcadores.
   * Si el fichero no existe o el contenido no es un JSON válido, devuelve [].
   */
  load() {
    if (!fs.existsSync(this.filePath)) {
      return [];
    }
    try {
      const content = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      return Array.isArray(content) ? content : [];
    } catch {
      return [];
    }
  }

  /**
   * Escribe la lista de marcadores en el fichero de persistencia.
   */
  save(bookmarks) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(bookmarks, null, 2));
  }
}

module.exports = BookmarkRepository;