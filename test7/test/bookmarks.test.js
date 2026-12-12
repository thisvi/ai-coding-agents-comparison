import { describe, it, before, after, beforeEach, mock } from 'node:test';
import assert from 'node:assert';
import supertest from 'supertest';
import fs from 'fs';
import path from 'path';
import app from '../src/index.js';

const DATA_FILE = path.join(process.cwd(), 'data', 'bookmarks.json');
const request = supertest(app);

function resetDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
}

before(() => {
  resetDataFile();
});

after(() => {
  resetDataFile();
});

beforeEach(() => {
  resetDataFile();
});

describe('GET /bookmarks', () => {
  it('should return empty array initially', async () => {
    const res = await request.get('/bookmarks').expect(200);
    assert.deepStrictEqual(res.body, []);
  });

  it('should return all bookmarks', async () => {
    await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test'] })
      .expect(201);
    await request.post('/bookmarks')
      .send({ url: 'https://example2.com', title: 'Example 2', tags: ['demo'] })
      .expect(201);

    const res = await request.get('/bookmarks').expect(200);
    assert.strictEqual(res.body.length, 2);
    assert.strictEqual(res.body[0].title, 'Example');
    assert.strictEqual(res.body[1].title, 'Example 2');
  });

  it('should filter by tag', async () => {
    await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test', 'node'] })
      .expect(201);
    await request.post('/bookmarks')
      .send({ url: 'https://example2.com', title: 'Example 2', tags: ['demo'] })
      .expect(201);

    const res = await request.get('/bookmarks?tag=test').expect(200);
    assert.strictEqual(res.body.length, 1);
    assert.strictEqual(res.body[0].title, 'Example');
    assert(res.body[0].tags.includes('test'));
  });
});

describe('GET /bookmarks/:id', () => {
  it('should return bookmark by id', async () => {
    const createRes = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test'] })
      .expect(201);
    const id = createRes.body.id;

    const res = await request.get(`/bookmarks/${id}`).expect(200);
    assert.strictEqual(res.body.id, id);
    assert.strictEqual(res.body.title, 'Example');
  });

  it('should return 404 for non-existent id', async () => {
    const res = await request.get('/bookmarks/non-existent-id').expect(404);
    assert.strictEqual(res.body.error, 'Bookmark not found');
  });
});

describe('POST /bookmarks', () => {
  it('should create a bookmark with valid data', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test', 'node'] })
      .expect(201);

    assert(res.body.id);
    assert.strictEqual(res.body.url, 'https://example.com');
    assert.strictEqual(res.body.title, 'Example');
    assert.deepStrictEqual(res.body.tags, ['test', 'node']);
    assert(res.body.createdAt);
  });

  it('should create bookmark with empty tags array by default', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' })
      .expect(201);

    assert.deepStrictEqual(res.body.tags, []);
  });

  it('should return 400 when title is missing', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com' })
      .expect(400);

    assert.strictEqual(res.body.error, 'title is required');
  });

  it('should return 400 when title is empty string', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: '' })
      .expect(400);

    assert.strictEqual(res.body.error, 'title is required');
  });

  it('should return 400 when url is missing', async () => {
    const res = await request.post('/bookmarks')
      .send({ title: 'Example' })
      .expect(400);

    assert.strictEqual(res.body.error, 'url must be a valid URL');
  });

  it('should return 400 when url is invalid', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'not-a-url', title: 'Example' })
      .expect(400);

    assert.strictEqual(res.body.error, 'url must be a valid URL');
  });

  it('should return 400 when tags is not an array', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: 'not-array' })
      .expect(400);

    assert.strictEqual(res.body.error, 'tags must be an array of strings');
  });

  it('should return 400 when tags contains non-string', async () => {
    const res = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['valid', 123] })
      .expect(400);

    assert.strictEqual(res.body.error, 'tags must be an array of strings');
  });
});

describe('PUT /bookmarks/:id', () => {
  it('should update an existing bookmark', async () => {
    const createRes = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test'] })
      .expect(201);
    const id = createRes.body.id;

    const res = await request.put(`/bookmarks/${id}`)
      .send({ url: 'https://updated.com', title: 'Updated', tags: ['updated'] })
      .expect(200);

    assert.strictEqual(res.body.id, id);
    assert.strictEqual(res.body.url, 'https://updated.com');
    assert.strictEqual(res.body.title, 'Updated');
    assert.deepStrictEqual(res.body.tags, ['updated']);
    assert.strictEqual(res.body.createdAt, createRes.body.createdAt);
  });

  it('should return 404 for non-existent id', async () => {
    const res = await request.put('/bookmarks/non-existent-id')
      .send({ url: 'https://example.com', title: 'Example' })
      .expect(404);

    assert.strictEqual(res.body.error, 'Bookmark not found');
  });

  it('should return 400 when title is missing', async () => {
    const createRes = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' })
      .expect(201);
    const id = createRes.body.id;

    const res = await request.put(`/bookmarks/${id}`)
      .send({ url: 'https://example.com' })
      .expect(400);

    assert.strictEqual(res.body.error, 'title is required');
  });

  it('should return 400 when url is invalid', async () => {
    const createRes = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example' })
      .expect(201);
    const id = createRes.body.id;

    const res = await request.put(`/bookmarks/${id}`)
      .send({ url: 'invalid', title: 'Example' })
      .expect(400);

    assert.strictEqual(res.body.error, 'url must be a valid URL');
  });
});

describe('DELETE /bookmarks/:id', () => {
  it('should delete an existing bookmark', async () => {
    const createRes = await request.post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Example', tags: ['test'] })
      .expect(201);
    const id = createRes.body.id;

    await request.delete(`/bookmarks/${id}`).expect(204);

    const getRes = await request.get(`/bookmarks/${id}`).expect(404);
    assert.strictEqual(getRes.body.error, 'Bookmark not found');
  });

  it('should return 404 for non-existent id', async () => {
    const res = await request.delete('/bookmarks/non-existent-id').expect(404);
    assert.strictEqual(res.body.error, 'Bookmark not found');
  });
});