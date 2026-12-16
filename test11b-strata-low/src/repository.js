import fs from 'fs/promises';
import path from 'path';

const FILE_PATH = path.join(process.cwd(), 'data', 'bookmarks.json');

export class BookmarkRepository {
  constructor() {
    this.filePath = FILE_PATH;
  }

  async load() {
    try {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const raw = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  async save(bookmarks) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(bookmarks, null, 2), 'utf8');
  }

  async getAll() {
    return this.load();
  }

  async getById(id) {
    const bookmarks = await this.load();
    return bookmarks.find((b) => b.id === id) || null;
  }

  async create(bookmark) {
    const bookmarks = await this.load();
    bookmarks.push(bookmark);
    await this.save(bookmarks);
    return bookmark;
  }

  async update(id, bookmark) {
    const bookmarks = await this.load();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return null;
    bookmarks[index] = bookmark;
    await this.save(bookmarks);
    return bookmark;
  }

  async delete(id) {
    const bookmarks = await this.load();
    const index = bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return null;
    bookmarks.splice(index, 1);
    await this.save(bookmarks);
    return true;
  }
}
