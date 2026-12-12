const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'bookmarks.json');

async function readFile() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (_) {
    return [];
  }
}

async function writeFile(bookmarks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(bookmarks, null, 2));
}

async function findAll() {
  return readFile();
}

async function save(bookmarks) {
  await writeFile(bookmarks);
}

async function findById(id) {
  const bookmarks = await readFile();
  return bookmarks.find(b => b.id === id) || null;
}

async function findByTag(tag) {
  const bookmarks = await readFile();
  if (!tag) return bookmarks;
  return bookmarks.filter(b => b.tags?.includes(tag));
}

module.exports = {
  findAll,
  save,
  findById,
  findByTag,
};