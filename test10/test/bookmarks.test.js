const assert = require('assert');
const request = require('supertest');
const app = require('../src/app');
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');

const DATA_FILE = path.join(__dirname, '..', 'data', 'bookmarks.json');

// Ensure data file starts empty for each test run
fs.writeFileSync(DATA_FILE, '[]');

test('POST /bookmarks with valid data creates a bookmark', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({
      title: 'Acme Blog',
      url: 'https://acme.com/blog',
      tags: ['tech', 'startup']
    });
  assert.strictEqual(res.status, 201);
  assert.ok(res.body.id);
  assert.strictEqual(res.body.title, 'Acme Blog');
  assert(Array.isArray(res.body.tags));
  createdId = res.body.id;
});

test('GET /bookmarks returns all bookmarks', async () => {
  const res = await request(app).get('/bookmarks');
  assert.strictEqual(res.status, 200);
  const all = res.body;
  assert(Array.isArray(all));
  const found = all.find(b => b.id === createdId);
  assert(found, 'Created bookmark not found in GET /bookmarks');
});

test('GET /bookmarks?tag=tech filters by tag', async () => {
  const res = await request(app).get('/bookmarks').query({ tag: 'tech' });
  assert.strictEqual(res.status, 200);
  if (createdId) {
    const found = res.body.find(b => b.id === createdId);
    assert(found, 'Created bookmark not found when filtering by tag');
    assert(found.tags.includes('tech'));
  }
});

test('GET /bookmarks/:id returns existing bookmark', async () => {
  const res = await request(app).get(`/bookmarks/${createdId}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.title, 'Acme Blog');
});

test('GET /bookmarks/:id returns 404 for non-existing id', async () => {
  const res = await request(app).get('/bookmarks/non-existing');
  assert.strictEqual(res.status, 404);
});

test('POST /bookmarks with missing title returns 400', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ url: 'https://example.com' });
  assert.strictEqual(res.status, 400);
  assert(res.body.message.includes('Title'));
});

test('POST /bookmarks with invalid url returns 400', async () => {
  const res = await request(app)
    .post('/bookmarks')
    .send({ title: 'Bad URL', url: 'not-a-url' });
  assert.strictEqual(res.status, 400);
  assert(res.body.message.includes('Invalid URL'));
});

test('PUT /bookmarks/:id with missing title returns 400', async () => {
  const res = await request(app)
    .put(`/bookmarks/${createdId}`)
    .send({ url: 'https://example.com' });
  assert.strictEqual(res.status, 400);
  assert(res.body.message.includes('Title'));
});

test('PUT /bookmarks/:id with invalid url returns 400', async () => {
  const res = await request(app)
    .put(`/bookmarks/${createdId}`)
    .send({ title: 'Updated', url: 'not-a-url' });
  assert.strictEqual(res.status, 400);
  assert(res.body.message.includes('Invalid URL'));
});

test('PUT /bookmarks/:id with non-existing id returns 404', async () => {
  const res = await request(app)
    .put('/bookmarks/invalid-id')
    .send({ title: 'Test', url: 'https://example.com' });
  assert.strictEqual(res.status, 404);
});

test('DELETE /bookmarks/:id deletes existing', async () => {
  const res = await request(app).delete(`/bookmarks/${createdId}`);
  assert.strictEqual(res.status, 204);
});

test('DELETE /bookmarks/:id returns 404 when trying to delete non-existing', async () => {
  const res = await request(app).delete('/bookmarks/does-not-exist');
  assert.strictEqual(res.status, 404);
});