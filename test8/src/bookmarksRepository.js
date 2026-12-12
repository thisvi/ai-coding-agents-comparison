const fs = require('node:fs/promises');
const path = require('node:path');

const DEFAULT_FILE_PATH = path.join(__dirname, '..', 'data', 'bookmarks.json');

class BookmarksRepository {
  constructor(filePath = DEFAULT_FILE_PATH) {
    this.filePath = filePath;
  }

  async _ensureFile() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]\n', 'utf8');
    }
  }

  async _readAll() {
    await this._ensureFile();
    const raw = await fs.readFile(this.filePath, 'utf8');
    if (!raw.trim()) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }

  async _writeAll(bookmarks) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, `${JSON.stringify(bookmarks, null, 2)}\n`, 'utf8');
  }

  async getAll() {
    return this._readAll();
  }

  async getById(id) {
    const bookmarks = await this._readAll();
    return bookmarks.find((bookmark) => bookmark.id === id) || null;
  }

  async create(bookmark) {
    const bookmarks = await this._readAll();
    bookmarks.push(bookmark);
    await this._writeAll(bookmarks);
    return bookmark;
  }

  async update(id, updates) {
    const bookmarks = await this._readAll();
    const index = bookmarks.findIndex((bookmark) => bookmark.id === id);
    if (index === -1) {
      return null;
    }
    bookmarks[index] = { ...bookmarks[index], ...updates };
    await this._writeAll(bookmarks);
    return bookmarks[index];
  }

  async delete(id) {
    const bookmarks = await this._readAll();
    const index = bookmarks.findIndex((bookmark) => bookmark.id === id);
    if (index === -1) {
      return false;
    }
    bookmarks.splice(index, 1);
    await this._writeAll(bookmarks);
    return true;
  }
}

module.exports = BookmarksRepository;
module.exports.BookmarksRepository = BookmarksRepository;
module.exports.DEFAULT_FILE_PATH = DEFAULT_FILE_PATH;
