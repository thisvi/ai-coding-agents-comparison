import { describe, it } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../src/index.js';

describe('Bookmarks API - Test Suite', () => {

  // ─── Helpers ──────────────────────────────────────────────
  function makeValidBookmark(overrides = {}) {
    return {
      url: 'https://example.com',
      title: 'Ejemplo',
      tags: ['tech', 'docs'],
      ...overrides,
    };
  }

  // ─── GET /bookmarks (list all) ───────────────────────────
  describe('GET /bookmarks', () => {
    it('debería devolver una lista vacía al inicio', async () => {
      const res = await request(app).get('/bookmarks');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.strictEqual(res.body.length, 0);
    });

    it('debería devolver todos los bookmarks creados', async () => {
      const b1 = await request(app).post('/bookmarks').send(makeValidBookmark({ title: 'Test 1' }));
      const b2 = await request(app).post('/bookmarks').send(makeValidBookmark({ title: 'Test 2' }));
      assert.strictEqual(b1.status, 201);
      assert.strictEqual(b2.status, 201);

      const res = await request(app).get('/bookmarks');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 2);
    });
  });

  // ─── GET /bookmarks/:id ──────────────────────────────────
  describe('GET /bookmarks/:id', () => {
    it('debería devolver el bookmark por ID', async () => {
      const createRes = await request(app)
        .post('/bookmarks')
        .send(makeValidBookmark({ title: 'Buscar por ID' }));
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await request(app).get(`/bookmarks/${id}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.title, 'Buscar por ID');
    });

    it('debería devolver 404 si el bookmark no existe', async () => {
      const res = await request(app).get('/bookmarks/999999-nonexistent');
      assert.strictEqual(res.status, 404);
    });
  });
  // ─── PUT /bookmarks/:id (partial update) ─────────────────
  describe('PUT /bookmarks/:id', () => {
    it('debería actualizar un bookmark existente', async () => {
      const createRes = await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Antes de Actualizar' })
      );
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await request(app)
        .put(`/bookmarks/${id}`)
        .send({ title: 'Despues de Actualizar' });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.title, 'Despues de Actualizar');
    });

    it('debería actualizar solo campos proporcionados (parcial)', async () => {
      const createRes = await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Original', tags: ['a', 'b'] })
      );
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      // Solo actualiza la URL
      const res = await request(app).put(`/bookmarks/${id}`).send({
        url: 'https://new-url.com',
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.url, 'https://new-url.com');
    });

    it('debería devolver 404 si el bookmark no existe al actualizar', async () => {
      const res = await request(app).put('/bookmarks/999-nonexistent').send({ title: 'X' });
      assert.strictEqual(res.status, 404);
    });

    it('debería validar url en actualización si se proporciona', async () => {
      const createRes = await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Validate Update' })
      );
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const res = await request(app).put(`/bookmarks/${id}`).send({ url: 'bad-url' });
      assert.strictEqual(res.status, 400);
    });
  });

  // ─── DELETE /bookmarks/:id ───────────────────────────────
  describe('DELETE /bookmarks/:id', () => {
    it('debería eliminar un bookmark existente', async () => {
      const createRes = await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Para Eliminar' })
      );
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const delRes = await request(app).delete(`/bookmarks/${id}`);
      assert.strictEqual(delRes.status, 204);

      // Verificar que ya no existe
      const getRes = await request(app).get(`/bookmarks/${id}`);
      assert.strictEqual(getRes.status, 404);
    });

    it('debería devolver 404 si intenta eliminar un bookmark inexistente', async () => {
      const res = await request(app).delete('/bookmarks/999-nonexistent');
      assert.strictEqual(res.status, 404);
    });
  });

  // ─── GET /bookmarks?tag=xxx (filter by tag) ──────────────
  describe('GET /bookmarks?tag=xxx', () => {
    it('debería filtrar bookmarks por tag exacta', async () => {
      await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Tag Test A', tags: ['dev'] })
      );
      await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'Tag Test B', tags: ['other'] })
      );

      const res = await request(app).get('/bookmarks?tag=dev');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 1);
      assert.strictEqual(res.body[0].title, 'Tag Test A');
    });

    it('debería devolver lista vacia si no hay bookmarks con esa tag', async () => {
      const res = await request(app).get('/bookmarks?tag=xxx-no-existe');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.length, 0);
    });
  });

  // ─── End-to-end: Create → Read → Update → Delete ─────────
  describe('E2E Flow: CRUD completo', () => {
    it('debería crear, leer, actualizar y eliminar un bookmark en secuencia', async () => {
      const createRes = await request(app).post('/bookmarks').send(
        makeValidBookmark({ title: 'E2E Test', tags: ['e2e'] })
      );
      assert.strictEqual(createRes.status, 201);
      const id = createRes.body.id;

      const readRes = await request(app).get(`/bookmarks/${id}`);
      assert.strictEqual(readRes.status, 200);
      assert.strictEqual(readRes.body.title, 'E2E Test');

      const updateRes = await request(app)
        .put(`/bookmarks/${id}`)
        .send({ title: 'E2E Actualizado' });
      assert.strictEqual(updateRes.status, 200);
      assert.strictEqual(updateRes.body.title, 'E2E Actualizado');

      const deleteRes = await request(app).delete(`/bookmarks/${id}`);
      assert.strictEqual(deleteRes.status, 204);

      const verifyRes = await request(app).get(`/bookmarks/${id}`);
      assert.strictEqual(verifyRes.status, 404);
    });
  });
});
