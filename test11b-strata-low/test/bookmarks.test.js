import test from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();
import { BookmarkRepository } from '../src/repository.js';
import fs from 'fs';
import path from 'path';

const FILE_PATH = path.join(process.cwd(), 'data', 'bookmarks.json');

async function cleanFile() {
  try {
    fs.unlinkSync(FILE_PATH);
  } catch {}
}

test.beforeEach(async () => {
  await cleanFile();
});

test('GET /bookmarks lista vacía', async () => {
  const res = await supertest(app).get('/bookmarks');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, []);
});

test('GET /bookmarks con ?tag=xxx filtra', async () => {
  const a = await supertest(app).post('/bookmarks').send({ url: 'https://a.com', title: 'A', tags: ['tech', 'news'] });
  assert.equal(a.status, 201);
  const b = await supertest(app).post('/bookmarks').send({ url: 'https://b.com', title: 'B', tags: ['cooking'] });
  assert.equal(b.status, 201);

  const res = await supertest(app).get('/bookmarks?tag=tech');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 1);
  assert.equal(res.body[0].title, 'A');
  assert.ok(res.body[0].tags.includes('tech'));
});

test('POST /bookmarks crea con id, createdAt', async () => {
  const res = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Example', tags: ['demo'] });
  assert.equal(res.status, 201);
  assert.ok(res.body.id);
  assert.equal(res.body.url, 'https://example.com');
  assert.equal(res.body.title, 'Example');
  assert.deepEqual(res.body.tags, ['demo']);
  assert.ok(res.body.createdAt);
});

test('POST /bookmarks con title vacío -> 400', async () => {
  const res = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: '' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('POST /bookmarks sin title -> 400', async () => {
  const res = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('POST /bookmarks con URL inválida -> 400', async () => {
  const res = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'not-a-url', title: 'Bad' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('GET /bookmarks/:id devuelve el marcador', async () => {
  const created = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Example', tags: ['demo'] });
  const res = await supertest(app).get(`/bookmarks/${created.body.id}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.id, created.body.id);
  assert.equal(res.body.title, 'Example');
});

test('GET /bookmarks/:id con id no existe -> 404', async () => {
  const res = await supertest(app).get('/bookmarks/does-not-exist');
  assert.equal(res.status, 404);
  assert.ok(res.body.error);
});

test('PUT /bookmarks/:id actualiza', async () => {
  const created = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Example', tags: ['demo'] });
  const res = await supertest(app)
    .put(`/bookmarks/${created.body.id}`)
    .send({ url: 'https://updated.com', title: 'Updated', tags: ['new'] });
  assert.equal(res.status, 200);
  assert.equal(res.body.url, 'https://updated.com');
  assert.equal(res.body.title, 'Updated');
  assert.deepEqual(res.body.tags, ['new']);
});

test('PUT /bookmarks/:id con id no existe -> 404', async () => {
  const res = await supertest(app)
    .put('/bookmarks/does-not-exist')
    .send({ url: 'https://example.com', title: 'X' });
  assert.equal(res.status, 404);
  assert.ok(res.body.error);
});

test('PUT /bookmarks/:id con URL inválida -> 400', async () => {
  const created = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Example' });
  const res = await supertest(app)
    .put(`/bookmarks/${created.body.id}`)
    .send({ url: 'bad', title: 'Updated' });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('DELETE /bookmarks/:id borra', async () => {
  const created = await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com', title: 'Example' });
  const res = await supertest(app).delete(`/bookmarks/${created.body.id}`);
  assert.equal(res.status, 204);

  const after = await supertest(app).get('/bookmarks');
  assert.equal(after.body.length, 0);
});

test('DELETE /bookmarks/:id con id no existe -> 404', async () => {
  const res = await supertest(app).delete('/bookmarks/does-not-exist');
  assert.equal(res.status, 404);
  assert.ok(res.body.error);
});

test('persistencia en data/bookmarks.json', async () => {
  const repo = new BookmarkRepository();
  await supertest(app)
    .post('/bookmarks')
    .send({ url: 'https://persist.com', title: 'Persist', tags: ['p'] });

  const raw = fs.readFileSync(FILE_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Persist');
});
