const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/index');

const DATA_PATH = path.join(__dirname, '..', 'data', 'bookmarks.json');

function resetData() {
  // Necesitamos eliminar la instancia previa del servidor si existe para no acumular puertos
  // Pero como usamos supertest sobre el mismo objeto app en memoria,
  // podemos simplemente reescribir el archivo de datos.
  fs.writeFileSync(DATA_PATH, '[]', 'utf-8');
}

function getBookmarks() {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

// ───────── helpers ─────────

/**
 * Crear helper para generar un bookmark válido sin depender de tests previos.
 * Inyecta el timestamp en lugar de usar Date.now() en la app (lo cual es frágil).
 */

// ─── SETUP ────────────────────────────────────────────────────────

test('setup: datos vacíos', async () => {
  resetData();
});

// ─── GET /bookmarks ────────────────────────────────────────────────

test('GET /bookmarks devuelve lista vacía al inicio', async () => {
  const res = await request(app).get('/bookmarks');
  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 0);
});

test('GET /bookmarks retorna lista tras crear bookmarks', async () => {
  // Crear bookmarks de forma independiente (sin depender del test anterior)
  await request(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Ejemplo' });

  await request(app)
    .post('/bookmarks')
    .send({ url: 'https://nodejs.org', title: 'Node.js', tags: ['docs', 'javascript'] });

  const res = await request(app).get('/bookmarks');
  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 2);
});

test('GET /bookmarks?tag=javascript filtra correctamente', async () => {
  const res = await request(app).get('/bookmarks').query({ tag: 'javascript' });
  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 1);
  assert.ok(res.body[0].tags.includes('javascript'));
});

test('GET /bookmarks?tag=inexistente devuelve []', async () => {
  const res = await request(app).get('/bookmarks').query({ tag: 'noexiste' });
  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 0);
});

// ─── GET /bookmarks/:id ────────────────────────────────────────────

test('GET /bookmarks/:id devuelve bookmark existente', async () => {
  const listRes = await request(app).get('/bookmarks');
  assert.ok(listRes.body.length > 0, 'Debe haber al menos un bookmark');
  const id = listRes.body[0].id;

  const res = await request(app).get(`/bookmarks/${id}`);
  assert.equal(res.statusCode, 200);
  assert.ok(typeof res.body.id === 'string' || typeof res.body.id === 'number');
  assert.equal(res.body.title, 'Ejemplo');
  assert.equal(res.body.url, 'https://example.com');
});

test('GET /bookmarks/:id devuelve 404 si no existe', async () => {
  const res = await request(app).get('/bookmarks/nonexistent-id');
  assert.equal(res.statusCode, 404);
  assert.ok(typeof res.body.error === 'string' || Array.isArray(res.body.errors));
});

// ─── POST /bookmarks ──────────────────────────────────────────────

test('POST /bookmarks crea un bookmark válido', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ url: 'https://nodejs.org', title: 'Node.js Docs', tags: ['docs'] });

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.url, 'https://nodejs.org');
  assert.equal(res.body.title, 'Node.js Docs');
  assert.ok(Array.isArray(res.body.tags));
  assert.ok(typeof res.body.createdAt === 'string');
});

test('POST /bookmarks valida title obligatorio', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com' });

  assert.equal(res.statusCode, 400);
  assert.ok(Array.isArray(res.body.errors));
});

test('POST /bookmarks valida title vacío', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: '' });

  assert.equal(res.statusCode, 400);
  assert.ok(Array.isArray(res.body.errors));
});

test('POST /bookmarks valida url no válida', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ url: 'not-a-url', title: 'Test' });

  assert.equal(res.statusCode, 400);
  assert.ok(Array.isArray(res.body.errors));
});

// ─── PUT /bookmarks/:id ──────────────────────────────────────────

test('PUT /bookmarks/:id actualiza un bookmark existente', async () => {
  const listRes = await request(app).get('/bookmarks');
  assert.ok(listRes.body.length > 0, 'Debe haber al menos un bookmark para actualizar');
  const id = listRes.body[0].id;

  const res = await request(app)
    .put(`/bookmarks/${id}`)
    .send({ title: 'Nuevo Título', tags: ['updated'] });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.title, 'Nuevo Título');
});

test('PUT /bookmarks/:id devuelve 404 si no existe', async () => {
  const res = await request(app)
    .put('/bookmarks/nonexistent-id')
    .send({ title: 'Nuevo' });

  assert.equal(res.statusCode, 404);
  assert.ok(Array.isArray(res.body.errors));
});

test('PUT /bookmarks/:id valida campos al actualizar', async () => {
  const listRes = await request(app).get('/bookmarks');
  assert.ok(listRes.body.length > 0, 'Debe haber al menos un bookmark para probar la actualización inválida');
  const id = listRes.body[0].id;

  const res = await request(app)
    .put(`/bookmarks/${id}`)
    .send({ title: '', url: 'bad-url' });

  // La API devuelve 400 porque los datos son inválidos (title vacío + URL inválida)
  assert.equal(res.statusCode, 400);
});

// ─── DELETE /bookmarks/:id ────────────────────────────────────────

test('DELETE /bookmarks/:id elimina un bookmark existente', async () => {
  const listRes = await request(app).get('/bookmarks');
  assert.ok(listRes.body.length > 0, 'Debe haber al menos un bookmark para eliminar');
  const id = listRes.body[0].id;

  const res = await request(app).delete(`/bookmarks/${id}`);
  assert.equal(res.statusCode, 204);

  // Verificar que ya no existe
  const afterRes = await request(app).get('/bookmarks');
  const remaining = afterRes.body.filter((b) => b.id === id);
  assert.equal(remaining.length, 0);
});

test('DELETE /bookmarks/:id devuelve 404 si no existe', async () => {
  const res = await request(app).delete('/bookmarks/nonexistent-id');
  assert.equal(res.statusCode, 404);
  assert.ok(Array.isArray(res.body.errors));
});
