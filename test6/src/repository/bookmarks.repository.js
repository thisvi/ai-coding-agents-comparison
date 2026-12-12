import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_FILE = path.resolve('data/bookmarks.json');

/**
 * Ensure the data file exists with an empty array.
 */
async function init() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([]));
  }
}

/**
 * Read all bookmarks from disk.
 */
async function findAll() {
  const data = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

/**
 * Write the full bookmarks array to disk.
 */
async function saveAll(bookmarks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(bookmarks, null, 2));
}

export { init, findAll, saveAll };
