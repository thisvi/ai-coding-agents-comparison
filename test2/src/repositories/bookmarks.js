const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../../data/bookmarks.json');

/**
 * Leer todos los bookmarks desde el fichero JSON.
 */
function findAll() {
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

/**
 * Leer un bookmark por su ID o null si no existe.
 */
function findById(id) {
  const bookmarks = findAll();
  return bookmarks.find((b) => b.id === id) || null;
}

/**
 * Guardar la lista completa de bookmarks en el fichero JSON.
 */
function save(bookmarks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
}

/**
 * Crear un nuevo bookmark y guardarlo.
 */
function create(bookmark) {
  const bookmarks = findAll();
  bookmarks.push(bookmark);
  save(bookmarks);
  return bookmark;
}

/**
 * Actualizar un bookmark existente según su ID.
 * Retorna null si no existe.
 */
function update(id, updates) {
  const bookmarks = findAll();
  const index = bookmarks.findIndex((b) => b.id === id);
  if (index === -1) return null;
  bookmarks[index] = { ...bookmarks[index], ...updates };
  save(bookmarks);
  return bookmarks[index];
}

/**
 * Eliminar un bookmark por su ID. Retorna true si se encontró y eliminó.
 */
function remove(id) {
  const bookmarks = findAll();
  const index = bookmarks.findIndex((b) => b.id === id);
  if (index === -1) return false;
  bookmarks.splice(index, 1);
  save(bookmarks);
  return true;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
