import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';

let dataDir;
let dataFile;

// Creates a bookmark through the API and returns the created resource.
async function createBookmark(payload) {
  const response = await request(app).post('/bookmarks').send(payload);
  assert.equal(response.status, 201);
  return response.body;
}

before(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), 'bookmarks-api-'));
  dataFile = path.join(dataDir, 'bookmarks.json');
  process.env.BOOKMARKS_DATA_FILE = dataFile;
});

beforeEach(async () => {
  await writeFile(dataFile, '[]', 'utf8');
});

after(async () => {
  delete process.env.BOOKMARKS_DATA_FILE;
  await rm(dataDir, { recursive: true, force: true });
});

describe('GET /bookmarks', () => {
  it('returns an empty array when there are no bookmarks', async () => {
    const response = await request(app).get('/bookmarks');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
  });

  it('returns every stored bookmark', async () => {
    await createBookmark({ url: 'https://example.com', title: 'Example' });
    await createBookmark({ url: 'https://nodejs.org', title: 'Node.js', tags: ['runtime'] });

    const response = await request(app).get('/bookmarks');

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 2);
    assert.deepEqual(
      response.body.map((bookmark) => bookmark.title),
      ['Example', 'Node.js'],
    );
  });

  it('filters bookmarks by tag', async () => {
    await createBookmark({ url: 'https://example.com', title: 'Example', tags: ['docs'] });
    await createBookmark({ url: 'https://nodejs.org', title: 'Node.js', tags: ['runtime'] });

    const response = await request(app).get('/bookmarks').query({ tag: 'runtime' });

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].title, 'Node.js');
  });

  it('returns an empty array when no bookmark matches the tag', async () => {
    await createBookmark({ url: 'https://example.com', title: 'Example', tags: ['docs'] });

    const response = await request(app).get('/bookmarks').query({ tag: 'unknown' });

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
  });
});

describe('GET /bookmarks/:id', () => {
  it('returns the bookmark matching the id', async () => {
    const created = await createBookmark({
      url: 'https://example.com',
      title: 'Example',
      tags: ['docs'],
    });

    const response = await request(app).get(`/bookmarks/${created.id}`);

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, created);
  });

  it('returns 404 when the id does not exist', async () => {
    const response = await request(app).get('/bookmarks/does-not-exist');

    assert.equal(response.status, 404);
    assert.match(response.body.error, /not found/i);
  });
});

describe('POST /bookmarks', () => {
  it('creates a bookmark with a generated id, createdAt and default tags', async () => {
    const response = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' });

    assert.equal(response.status, 201);
    assert.match(response.body.id, /^[0-9a-f-]{36}$/);
    assert.equal(response.body.url, 'https://example.com');
    assert.equal(response.body.title, 'Example');
    assert.deepEqual(response.body.tags, []);
    assert.ok(!Number.isNaN(Date.parse(response.body.createdAt)));
  });

  it('persists the bookmark so it can be read back', async () => {
    const created = await createBookmark({
      url: 'https://example.com',
      title: 'Example',
      tags: ['a', 'b'],
    });

    const response = await request(app).get('/bookmarks');

    assert.equal(response.body.length, 1);
    assert.deepEqual(response.body[0], created);
  });

  it('returns 400 when the title is missing', async () => {
    const response = await request(app).post('/bookmarks').send({ url: 'https://example.com' });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /title/i);
  });

  it('returns 400 when the title is blank', async () => {
    const response = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: '   ' });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /title/i);
  });

  it('returns 400 when the url is not a valid URL', async () => {
    const response = await request(app)
      .post('/bookmarks')
      .send({ url: 'not-a-url', title: 'Example' });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /url/i);
  });

  it('returns 400 when tags is not an array of strings', async () => {
    const response = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: [1, 2] });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /tags/i);
  });
});

describe('PUT /bookmarks/:id', () => {
  it('updates the bookmark and keeps its id and createdAt', async () => {
    const created = await createBookmark({ url: 'https://example.com', title: 'Example' });

    const response = await request(app)
      .put(`/bookmarks/${created.id}`)
      .send({ url: 'https://example.org', title: 'Updated', tags: ['news'] });

    assert.equal(response.status, 200);
    assert.equal(response.body.id, created.id);
    assert.equal(response.body.createdAt, created.createdAt);
    assert.equal(response.body.url, 'https://example.org');
    assert.equal(response.body.title, 'Updated');
    assert.deepEqual(response.body.tags, ['news']);
  });

  it('returns 400 when the payload is invalid', async () => {
    const created = await createBookmark({ url: 'https://example.com', title: 'Example' });

    const response = await request(app)
      .put(`/bookmarks/${created.id}`)
      .send({ url: 'not-a-url', title: 'Updated' });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /url/i);
  });

  it('returns 404 when the id does not exist', async () => {
    const response = await request(app)
      .put('/bookmarks/does-not-exist')
      .send({ url: 'https://example.com', title: 'Example' });

    assert.equal(response.status, 404);
    assert.match(response.body.error, /not found/i);
  });
});

describe('DELETE /bookmarks/:id', () => {
  it('deletes the bookmark and returns 204', async () => {
    const created = await createBookmark({ url: 'https://example.com', title: 'Example' });

    const deleteResponse = await request(app).delete(`/bookmarks/${created.id}`);
    assert.equal(deleteResponse.status, 204);

    const getResponse = await request(app).get(`/bookmarks/${created.id}`);
    assert.equal(getResponse.status, 404);

    const listResponse = await request(app).get('/bookmarks');
    assert.deepEqual(listResponse.body, []);
  });

  it('returns 404 when the id does not exist', async () => {
    const response = await request(app).delete('/bookmarks/does-not-exist');

    assert.equal(response.status, 404);
    assert.match(response.body.error, /not found/i);
  });
});
