import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'bookmarks.json');

// Resolved on every call so tests can point to an isolated file via the environment.
function getDataFile() {
  return process.env.BOOKMARKS_DATA_FILE ?? DEFAULT_DATA_FILE;
}

// Reads the whole collection. A missing or empty file is treated as an empty collection.
async function readCollection() {
  try {
    const content = await readFile(getDataFile(), 'utf8');

    if (content.trim() === '') {
      return [];
    }

    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function writeCollection(bookmarks) {
  const dataFile = getDataFile();
  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(bookmarks, null, 2)}\n`, 'utf8');
}

export async function findAll() {
  return readCollection();
}

export async function findById(id) {
  const bookmarks = await readCollection();
  return bookmarks.find((bookmark) => bookmark.id === id) ?? null;
}

export async function insert(bookmark) {
  const bookmarks = await readCollection();
  bookmarks.push(bookmark);
  await writeCollection(bookmarks);
  return bookmark;
}

export async function update(id, changes) {
  const bookmarks = await readCollection();
  const index = bookmarks.findIndex((bookmark) => bookmark.id === id);

  if (index === -1) {
    return null;
  }

  const updated = { ...bookmarks[index], ...changes, id };
  bookmarks[index] = updated;
  await writeCollection(bookmarks);
  return updated;
}

export async function remove(id) {
  const bookmarks = await readCollection();
  const index = bookmarks.findIndex((bookmark) => bookmark.id === id);

  if (index === -1) {
    return null;
  }

  const [removed] = bookmarks.splice(index, 1);
  await writeCollection(bookmarks);
  return removed;
}
