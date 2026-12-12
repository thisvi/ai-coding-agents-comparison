const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app } = require('../app');

const BASE = '/bookmarks';

describe('Bookmarks API', () => {
  let createdId;

  // Reset data file before each test
  before(async () => {
    const fs = require('fs');
    fs.writeFileSync('./data/bookmarks.json', '[]', 'utf-8');
  });

  describe('GET /bookmarks', () => {
    it('should return an empty array initially', async () => {
      const res = await request(app).get(BASE);
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.equal(res.body.length, 0);
    });

    it('should return all bookmarks after creating some', async () => {
      // Create a bookmark first
      const createRes = await request(app)
        .post(BASE)
        .send({ url: 'https://example.com', title: 'Example' });
      assert.equal(createRes.status, 201);
      createdId = createRes.body.id;

      // Now GET should return it
      const res = await request(app).get(BASE);
      assert.equal(res.status, 200);
      assert.equal(res.body.length, 1);
      assert.equal(res.body[0].title, 'Example');
    });

    it('should filter by tag', async () => {
      // Create a bookmark with tags
      await request(app)
        .post(BASE)
        .send({ url: 'https://nodejs.org', title: 'Node.js', tags: ['js', 'backend'] });

      const res = await request(app).get(`${BASE}?tag=js`);
      assert.equal(res.status, 200);
      assert.equal(res.body.length, 1);
      assert.equal(res.body[0].tags.includes('js'), true);
    });

    it('should return empty array when tag filter matches nothing', async () => {
      const res = await request(app).get(`${BASE}?tag=nonexistent`);
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.equal(res.body.length, 0);
    });
  });

  describe('GET /bookmarks/:id', () => {
    it('should return a bookmark by id', async () => {
      // Create a bookmark to test against
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://expressjs.com', title: 'Express' });
      assert.equal(res.status, 201);
      const id = res.body.id;

      const getRes = await request(app).get(`${BASE}/${id}`);
      assert.equal(getRes.status, 200);
      assert.equal(getRes.body.title, 'Express');
      assert.equal(getRes.body.url, 'https://expressjs.com');
    });

    it('should return 404 when id does not exist', async () => {
      const res = await request(app).get(`${BASE}/nonexistent-id`);
      assert.equal(res.status, 404);
      assert.ok(res.body.error);
    });
  });

  describe('POST /bookmarks', () => {
    it('should create a bookmark with valid data', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://github.com', title: 'GitHub', tags: ['code', 'dev'] });
      assert.equal(res.status, 201);
      assert.equal(res.body.title, 'GitHub');
      assert.equal(res.body.url, 'https://github.com');
      assert.ok(Array.isArray(res.body.tags));
      assert.ok(res.body.id);
      assert.ok(res.body.createdAt);
    });

    it('should return 400 when title is missing', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://example.com' });
      assert.equal(res.status, 400);
      assert.ok(res.body.errors);
    });

    it('should return 400 when title is empty', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://example.com', title: '' });
      assert.equal(res.status, 400);
      assert.ok(res.body.errors);
    });

    it('should return 400 when url is missing', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ title: 'No URL' });
      assert.equal(res.status, 400);
      assert.ok(res.body.errors);
    });

    it('should return 400 when url is invalid', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'not-a-valid-url', title: 'Bad URL' });
      assert.equal(res.status, 400);
      assert.ok(res.body.errors);
    });

    it('should return 400 when both url and title are missing', async () => {
      const res = await request(app).post(BASE).send({});
      assert.equal(res.status, 400);
      assert.equal(res.body.errors.length, 2);
    });

    it('should accept bookmark without tags', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://docs.python.org', title: 'Python Docs' });
      assert.equal(res.status, 201);
      assert.equal(res.body.tags.length, 0);
    });
  });

  describe('PUT /bookmarks/:id', () => {
    it('should update a bookmark', async () => {
      // Create one to update
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://original.com', title: 'Original' });
      assert.equal(res.status, 201);
      const id = res.body.id;

      const updateRes = await request(app)
        .put(`${BASE}/${id}`)
        .send({ title: 'Updated', url: 'https://updated.com' });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.title, 'Updated');
      assert.equal(updateRes.body.url, 'https://updated.com');
    });

    it('should return 404 when updating non-existent bookmark', async () => {
      const res = await request(app)
        .put(`${BASE}/does-not-exist`)
        .send({ title: 'Ghost' });
      assert.equal(res.status, 404);
      assert.ok(res.body.error);
    });

    it('should return 400 when updating with invalid data', async () => {
      // Create one first
      const createRes = await request(app)
        .post(BASE)
        .send({ url: 'https://temp.com', title: 'Temp' });
      assert.equal(createRes.status, 201);
      const id = createRes.body.id;

      const updateRes = await request(app)
        .put(`${BASE}/${id}`)
        .send({ title: '' });
      assert.equal(updateRes.status, 400);
      assert.ok(updateRes.body.errors);
    });
  });

  describe('DELETE /bookmarks/:id', () => {
    it('should delete a bookmark', async () => {
      const res = await request(app)
        .post(BASE)
        .send({ url: 'https://delete-me.com', title: 'Delete Me' });
      assert.equal(res.status, 201);
      const id = res.body.id;

      const delRes = await request(app).delete(`${BASE}/${id}`);
      assert.equal(delRes.status, 200);
      assert.ok(delRes.body.message);

      // Verify it's gone
      const getRes = await request(app).get(`${BASE}/${id}`);
      assert.equal(getRes.status, 404);
    });

    it('should return 404 when deleting non-existent bookmark', async () => {
      const res = await request(app).delete(`${BASE}/does-not-exist`);
      assert.equal(res.status, 404);
      assert.ok(res.body.error);
    });
  });
});
