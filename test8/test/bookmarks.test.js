const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { createApp } = require('../src/app');

async function createTestContext(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bookmarks-test-'));
  const filePath = path.join(dir, 'bookmarks.json');
  await fs.writeFile(filePath, '[]\n', 'utf8');

  t.after(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  const app = createApp({ filePath });
  return { app, filePath };
}

const validBookmark = {
  url: 'https://example.com',
  title: 'Example',
  tags: ['tech', 'web'],
};

describe('bookmarks API', () => {
  test('GET /bookmarks returns an empty list initially', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).get('/bookmarks');

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  test('POST /bookmarks creates a bookmark (201) with id and createdAt', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).post('/bookmarks').send(validBookmark);

    assert.equal(res.status, 201);
    assert.equal(res.body.url, validBookmark.url);
    assert.equal(res.body.title, validBookmark.title);
    assert.deepEqual(res.body.tags, validBookmark.tags);
    assert.equal(typeof res.body.id, 'string');
    assert.ok(res.body.id.length > 0);
    assert.equal(typeof res.body.createdAt, 'string');
    assert.ok(!Number.isNaN(Date.parse(res.body.createdAt)));
  });

  test('POST /bookmarks defaults tags to [] when omitted', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.org', title: 'No tags' });

    assert.equal(res.status, 201);
    assert.deepEqual(res.body.tags, []);
  });

  test('POST /bookmarks persists the bookmark in the JSON file', async (t) => {
    const { app, filePath } = await createTestContext(t);

    const res = await request(app).post('/bookmarks').send(validBookmark);
    assert.equal(res.status, 201);

    const stored = JSON.parse(await fs.readFile(filePath, 'utf8'));
    assert.equal(stored.length, 1);
    assert.equal(stored[0].id, res.body.id);
    assert.equal(stored[0].url, validBookmark.url);
  });

  test('POST /bookmarks with an invalid url responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'not-a-url', title: 'Valid title', tags: [] });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('POST /bookmarks without title responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', tags: [] });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('POST /bookmarks without url responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).post('/bookmarks').send({ title: 'Valid title' });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('POST /bookmarks with an empty title responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: '   ' });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
  });

  test('POST /bookmarks with invalid tags responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: 'tech' });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
  });

  test('GET /bookmarks lists all bookmarks', async (t) => {
    const { app } = await createTestContext(t);

    await request(app).post('/bookmarks').send(validBookmark);
    await request(app)
      .post('/bookmarks')
      .send({ url: 'https://node.org', title: 'Node.js', tags: ['tech'] });

    const res = await request(app).get('/bookmarks');

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 2);
    assert.deepEqual(
      res.body.map((b) => b.title).sort(),
      ['Example', 'Node.js'],
    );
  });

  test('GET /bookmarks?tag=xxx filters by tag', async (t) => {
    const { app } = await createTestContext(t);

    await request(app).post('/bookmarks').send(validBookmark);
    await request(app)
      .post('/bookmarks')
      .send({ url: 'https://cooking.example.com', title: 'Cooking', tags: ['food'] });

    const res = await request(app).get('/bookmarks?tag=tech');

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].title, 'Example');

    const empty = await request(app).get('/bookmarks?tag=does-not-exist');
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.body, []);
  });

  test('GET /bookmarks/:id returns the bookmark', async (t) => {
    const { app } = await createTestContext(t);

    const created = await request(app).post('/bookmarks').send(validBookmark);
    const res = await request(app).get(`/bookmarks/${created.body.id}`);

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, created.body);
  });

  test('GET /bookmarks/:id with a non-existent id responds 404', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).get('/bookmarks/non-existent-id');

    assert.equal(res.status, 404);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('PUT /bookmarks/:id updates a bookmark preserving id and createdAt', async (t) => {
    const { app } = await createTestContext(t);

    const created = await request(app).post('/bookmarks').send(validBookmark);
    const update = {
      url: 'https://updated.example.com/articles/1',
      title: 'Updated title',
      tags: ['updated'],
    };

    const res = await request(app).put(`/bookmarks/${created.body.id}`).send(update);

    assert.equal(res.status, 200);
    assert.equal(res.body.id, created.body.id);
    assert.equal(res.body.createdAt, created.body.createdAt);
    assert.equal(res.body.url, update.url);
    assert.equal(res.body.title, update.title);
    assert.deepEqual(res.body.tags, update.tags);

    const fetched = await request(app).get(`/bookmarks/${created.body.id}`);
    assert.equal(fetched.body.title, 'Updated title');
  });

  test('PUT /bookmarks/:id with a non-existent id responds 404', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).put('/bookmarks/non-existent-id').send(validBookmark);

    assert.equal(res.status, 404);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('PUT /bookmarks/:id with an invalid url responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const created = await request(app).post('/bookmarks').send(validBookmark);
    const res = await request(app)
      .put(`/bookmarks/${created.body.id}`)
      .send({ url: 'not-a-url', title: 'Valid title' });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('PUT /bookmarks/:id without title responds 400', async (t) => {
    const { app } = await createTestContext(t);

    const created = await request(app).post('/bookmarks').send(validBookmark);
    const res = await request(app)
      .put(`/bookmarks/${created.body.id}`)
      .send({ url: 'https://example.com' });

    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });

  test('DELETE /bookmarks/:id removes the bookmark (204)', async (t) => {
    const { app } = await createTestContext(t);

    const created = await request(app).post('/bookmarks').send(validBookmark);
    const res = await request(app).delete(`/bookmarks/${created.body.id}`);

    assert.equal(res.status, 204);

    const fetched = await request(app).get(`/bookmarks/${created.body.id}`);
    assert.equal(fetched.status, 404);

    const list = await request(app).get('/bookmarks');
    assert.deepEqual(list.body, []);
  });

  test('DELETE /bookmarks/:id with a non-existent id responds 404', async (t) => {
    const { app } = await createTestContext(t);

    const res = await request(app).delete('/bookmarks/non-existent-id');

    assert.equal(res.status, 404);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });
});
