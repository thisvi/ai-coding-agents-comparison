import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'bookmarks.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
  }
}

function readAll() {
  ensureDataFile();
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeAll(bookmarks) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
}

export const bookmarkRepository = {
  findAll() {
    return readAll();
  },

  findById(id) {
    const bookmarks = readAll();
    return bookmarks.find(b => b.id === id);
  },

  findByTag(tag) {
    const bookmarks = readAll();
    return bookmarks.filter(b => b.tags.includes(tag));
  },

  create(bookmark) {
    const bookmarks = readAll();
    bookmarks.push(bookmark);
    writeAll(bookmarks);
    return bookmark;
  },

  update(id, updates) {
    const bookmarks = readAll();
    const index = bookmarks.findIndex(b => b.id === id);
    if (index === -1) return null;
    bookmarks[index] = { ...bookmarks[index], ...updates };
    writeAll(bookmarks);
    return bookmarks[index];
  },

  delete(id) {
    const bookmarks = readAll();
    const index = bookmarks.findIndex(b => b.id === id);
    if (index === -1) return false;
    bookmarks.splice(index, 1);
    writeAll(bookmarks);
    return true;
  }
};