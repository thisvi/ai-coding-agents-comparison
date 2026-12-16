const { describe, test, beforeEach } = require('node:test');
const assert = require('node:assert');
const supertest = require('supertest');
const fs = require('node:fs');
const path = require('node:path');

const app = require('../src/app');
const FILE_PATH = path.join(__dirname, '..', 'data', 'bookmarks.json');

function resetDataFile() {
  fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
  fs.writeFileSync(FILE_PATH, JSON.stringify([]));
}

function readDataFile() {
  return JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
}

describe('GET /bookmarks', () => {
  beforeEach(resetDataFile);

  test('devuelve lista vacía cuando no hay marcadores', async () => {
    const res = await supertest(app).get('/bookmarks');
    assert.strictEqual(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  test('lista todos los marcadores creados', async () => {
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a', 'b'] });
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://other.com', title: 'Other', tags: ['c'] });

    const res = await supertest(app).get('/bookmarks');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.length, 2);
    assert.strictEqual(res.body[0].title, 'Example');
    assert.strictEqual(res.body[1].title, 'Other');
  });

  test('filtra por etiqueta con ?tag=xxx', async () => {
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['node', 'js'] });
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://other.com', title: 'Other', tags: ['python'] });

    const res = await supertest(app).get('/bookmarks?tag=node');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.length, 1);
    assert.strictEqual(res.body[0].title, 'Example');
    assert.ok(Array.isArray(res.body[0].tags));
    assert.ok(res.body[0].tags.includes('node'));
  });

  test('filtra por etiqueta que no coincide: lista vacía', async () => {
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['node'] });

    const res = await supertest(app).get('/bookmarks?tag=rust');
    assert.strictEqual(res.status, 200);
    assert.deepEqual(res.body, []);
  });
});

describe('GET /bookmarks/:id', () => {
  beforeEach(resetDataFile);

  test('devuelve el marcador por id', async () => {
    const created = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a'] });
    assert.strictEqual(created.status, 201);
    assert.strictEqual(created.body.id, 1);

    const res = await supertest(app).get(`/bookmarks/${created.body.id}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.url, 'https://example.com');
    assert.strictEqual(res.body.title, 'Example');
    assert.strictEqual(res.body.createdAt, created.body.createdAt);
  });

  test('devuelve 404 cuando el id no existe', async () => {
    const res = await supertest(app).get('/bookmarks/99');
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
    assert.match(res.body.error, /no existe/);
  });
});

describe('POST /bookmarks', () => {
  beforeEach(resetDataFile);

  test('crea un marcador con todos los campos', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a', 'b'] });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.id, 1);
    assert.strictEqual(res.body.url, 'https://example.com');
    assert.strictEqual(res.body.title, 'Example');
    assert.deepEqual(res.body.tags, ['a', 'b']);
    assert.strictEqual(typeof res.body.createdAt, 'string');
  });

  test('crea un marcador sin tags: tags defaults a array vacío', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' });
    assert.strictEqual(res.status, 201);
    assert.deepEqual(res.body.tags, []);
  });

  test('devuelve 400 cuando la url no es válida', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'not-a-url', title: 'Example' });
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.error);
    assert.match(res.body.error, /URL válida/);
  });

  test('devuelve 400 cuando falta el título', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com' });
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.error);
    assert.match(res.body.error, /título es obligatorio/);
  });

  test('persista el marcador en data/bookmarks.json', async () => {
    await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a'] });

    const data = readDataFile();
    assert.strictEqual(data.length, 1);
    assert.strictEqual(data[0].title, 'Example');
    assert.strictEqual(data[0].url, 'https://example.com');
  });
});

describe('PUT /bookmarks/:id', () => {
  beforeEach(resetDataFile);

  test('actualiza un marcador existente', async () => {
    const created = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a'] });
    assert.strictEqual(created.status, 201);

    const res = await supertest(app)
      .put(`/bookmarks/${created.body.id}`)
      .send({ url: 'https://updated.com', title: 'Updated', tags: ['b', 'c'] });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, created.body.id);
    assert.strictEqual(res.body.url, 'https://updated.com');
    assert.strictEqual(res.body.title, 'Updated');
    assert.deepEqual(res.body.tags, ['b', 'c']);
    assert.strictEqual(res.body.createdAt, created.body.createdAt);
  });

  test('actualización sin tags conserva los tags existentes', async () => {
    const created = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a', 'b'] });

    const res = await supertest(app)
      .put(`/bookmarks/${created.body.id}`)
      .send({ url: 'https://updated.com', title: 'Updated' });
    assert.strictEqual(res.status, 200);
    assert.deepEqual(res.body.tags, ['a', 'b']);
  });

  test('devuelve 400 cuando la url no es válida en la actualización', async () => {
    const created = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' });

    const res = await supertest(app)
      .put(`/bookmarks/${created.body.id}`)
      .send({ url: 'bad', title: 'Updated' });
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.error);
    assert.match(res.body.error, /URL válida/);
  });

  test('devuelve 404 cuando el id no existe', async () => {
    const res = await supertest(app)
      .put('/bookmarks/99')
      .send({ url: 'https://example.com', title: 'Updated' });
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
    assert.match(res.body.error, /no existe/);
  });
});

describe('DELETE /bookmarks/:id', () => {
  beforeEach(resetDataFile);

  test('elimina un marcador existente', async () => {
    const created = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['a'] });
    assert.strictEqual(created.status, 201);

    const res = await supertest(app).delete(`/bookmarks/${created.body.id}`);
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.deleted);
    assert.strictEqual(res.body.deleted.title, 'Example');

    const list = await supertest(app).get('/bookmarks');
    assert.deepEqual(list.body, []);

    const data = readDataFile();
    assert.deepEqual(data, []);
  });

  test('devuelve 404 cuando el id no existe', async () => {
    const res = await supertest(app).delete('/bookmarks/99');
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
    assert.match(res.body.error, /no existe/);
  });
});