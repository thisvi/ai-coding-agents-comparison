import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE_PATH = path.join(__dirname, '..', 'data', 'bookmarks.json');

export class BookmarkRepository {
  constructor(filePath = DEFAULT_FILE_PATH) {
    this.filePath = filePath;
  }

  async #readAll() {
    try {
      const content = await fs.readFile(this.filePath, 'utf-8');
      if (!content.trim()) return [];
      const data = JSON.parse(content);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  async #writeAll(bookmarks) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(bookmarks, null, 2) + '\n', 'utf-8');
  }

  async getAll(tag) {
    const bookmarks = await this.#readAll();
    if (!tag) return bookmarks;
    return bookmarks.filter((b) => Array.isArray(b.tags) && b.tags.includes(tag));
  }

  async getById(id) {
    const bookmarks = await this.#readAll();
    return bookmarks.find((b) => b.id === id) || null;
  }

  async create(bookmark) {
    const bookmarks = await this.#readAll();
    bookmarks.push(bookmark);
    await this.#writeAll(bookmarks);
    return bookmark;
  }

  async update(id, data) {
    const bookmarks = await this.#readAll();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return null;
    bookmarks[index] = { ...bookmarks[index], ...data, id: bookmarks[index].id, createdAt: bookmarks[index].createdAt };
    await this.#writeAll(bookmarks);
    return bookmarks[index];
  }

  async delete(id) {
    const bookmarks = await this.#readAll();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return false;
    bookmarks.splice(index, 1);
    await this.#writeAll(bookmarks);
    return true;
  }
}
