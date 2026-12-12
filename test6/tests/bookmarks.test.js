import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../src/app.js';

const api = request(app);

describe('Bookmarks API', () => {
  beforeEach(async () => {
    // Reset data file before each test
    const fs = await import('node:fs/promises');
    await fs.writeFile('data/bookmarks.json', JSON.stringify([]));
  });

  describe('GET /bookmarks', () => {
    it('should return an empty array when there are no bookmarks', async () => {
      const res = await api.get('/bookmarks');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.strictEqual(res.body.length, 0);
    });

    it('should return all bookmarks', async () => {
      // Create a bookmark first
      const createRes = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example',
        tags: ['test'],
      });
      assert.strictEqual(createRes.status, 201);

      const res = await api.get('/bookmarks');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 1);
      assert.strictEqual(res.body[0].title, 'Example');
    });

    it('should filter bookmarks by tag', async () => {
      await api.post('/bookmarks').send({
        url: 'https://example.com/1',
        title: 'First',
        tags: ['dev'],
      });
      await api.post('/bookmarks').send({
        url: 'https://example.com/2',
        title: 'Second',
        tags: ['design'],
      });

      const res = await api.get('/bookmarks?tag=dev');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 1);
      assert.strictEqual(res.body[0].tags[0], 'dev');
    });

    it('should return empty array when tag filter matches nothing', async () => {
      await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'First',
        tags: ['dev'],
      });

      const res = await api.get('/bookmarks?tag=nonexistent');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 0);
    });
  });

  describe('GET /bookmarks/:id', () => {
    it('should return a bookmark by id', async () => {
      const createRes = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example',
        tags: ['test'],
      });
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await api.get(`/bookmarks/${id}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.id, id);
    });

    it('should return 404 when bookmark id does not exist', async () => {
      const res = await api.get('/bookmarks/00000000-0000-0000-0000-000000000000');
      assert.strictEqual(res.status, 404);
      assert.ok(res.body.error);
    });
  });

  describe('POST /bookmarks', () => {
    it('should create a new bookmark with valid data', async () => {
      const res = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example Site',
        tags: ['test', 'example'],
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.url, 'https://example.com');
      assert.strictEqual(res.body.title, 'Example Site');
      assert.deepStrictEqual(res.body.tags, ['test', 'example']);
      assert.ok(res.body.id);
      assert.ok(res.body.createdAt);
    });

    it('should return 400 when url is missing', async () => {
      const res = await api.post('/bookmarks').send({
        title: 'Example Site',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error);
    });

    it('should return 400 when url is invalid', async () => {
      const res = await api.post('/bookmarks').send({
        url: 'not-a-valid-url',
        title: 'Example Site',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error);
    });

    it('should return 400 when title is empty', async () => {
      const res = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: '',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error);
    });

    it('should return 400 when title is missing', async () => {
      const res = await api.post('/bookmarks').send({
        url: 'https://example.com',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error);
    });
  });

  describe('PUT /bookmarks/:id', () => {
    it('should update an existing bookmark', async () => {
      const createRes = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example',
        tags: ['test'],
      });
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await api.put(`/bookmarks/${id}`).send({
        title: 'Updated Title',
        tags: ['updated'],
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.title, 'Updated Title');
      assert.deepStrictEqual(res.body.tags, ['updated']);
    });

    it('should return 404 when updating a non-existent bookmark', async () => {
      const res = await api.put('/bookmarks/00000000-0000-0000-0000-000000000000').send({
        title: 'Nope',
      });
      assert.strictEqual(res.status, 404);
      assert.ok(res.body.error);
    });

    it('should return 400 when updating with an invalid url', async () => {
      const createRes = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example',
        tags: ['test'],
      });
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await api.put(`/bookmarks/${id}`).send({
        url: 'not-valid',
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error);
    });
  });

  describe('DELETE /bookmarks/:id', () => {
    it('should delete an existing bookmark', async () => {
      const createRes = await api.post('/bookmarks').send({
        url: 'https://example.com',
        title: 'Example',
        tags: ['test'],
      });
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await api.delete(`/bookmarks/${id}`);
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.message);

      // Verify it's gone
      const getRes = await api.get(`/bookmarks/${id}`);
      assert.strictEqual(getRes.status, 404);
    });

    it('should return 404 when deleting a non-existent bookmark', async () => {
      const res = await api.delete('/bookmarks/00000000-0000-0000-0000-000000000000');
      assert.strictEqual(res.status, 404);
      assert.ok(res.body.error);
    });
  });
});
