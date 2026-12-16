const fs = require('node:fs');
const path = require('node:path');

const FILE_PATH = path.join(__dirname, '..', 'data', 'bookmarks.json');

class BookmarkRepository {
  read() {
    if (!fs.existsSync(FILE_PATH)) return [];
    try {
      const data = JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  write(items) {
    fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
    fs.writeFileSync(FILE_PATH, JSON.stringify(items, null, 2));
  }

  all() {
    return this.read();
  }

  filterByTag(tag) {
    return this.read().filter((bookmark) => Array.isArray(bookmark.tags) && bookmark.tags.includes(tag));
  }

  findById(id) {
    return this.read().find((bookmark) => String(bookmark.id) === String(id));
  }

  nextId() {
    const items = this.read();
    return items.reduce((max, bookmark) => Math.max(max, bookmark.id), 0) + 1;
  }

  add(bookmark) {
    const items = this.read();
    items.push(bookmark);
    this.write(items);
    return bookmark;
  }

  update(id, bookmark) {
    const items = this.read();
    const index = items.findIndex((item) => String(item.id) === String(id));
    if (index === -1) return null;
    items[index] = { ...bookmark, id: items[index].id };
    this.write(items);
    return items[index];
  }

  remove(id) {
    const items = this.read();
    const index = items.findIndex((item) => String(item.id) === String(id));
    if (index === -1) return null;
    const removed = items[index];
    items.splice(index, 1);
    this.write(items);
    return removed;
  }
}

module.exports = new BookmarkRepository();