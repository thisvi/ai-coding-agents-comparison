const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'bookmarks.json');

function loadBookmarks() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveBookmarks(bookmarks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
}

function findAll() {
  return loadBookmarks();
}

function findById(id) {
  const bookmarks = loadBookmarks();
  // Compare as strings to handle both numeric and string IDs
  return bookmarks.find(b => String(b.id) === String(id)) || null;
}

function create(bookmark) {
  const bookmarks = loadBookmarks();
  bookmarks.push(bookmark);
  saveBookmarks(bookmarks);
  return bookmark;
}

function update(id, updates) {
  const bookmarks = loadBookmarks();
  const index = bookmarks.findIndex(b => String(b.id) === String(id));
  if (index === -1) return null;
  bookmarks[index] = { ...bookmarks[index], ...updates };
  saveBookmarks(bookmarks);
  return bookmarks[index];
}

function remove(id) {
  const bookmarks = loadBookmarks();
  const index = bookmarks.findIndex(b => String(b.id) === String(id));
  if (index === -1) return null;
  const [deleted] = bookmarks.splice(index, 1);
  saveBookmarks(bookmarks);
  return deleted;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
