import { describe, test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';

let tmpDir;
let filePath;
let app;

async function seed(bookmarks = []) {
  await fs.writeFile(filePath, JSON.stringify(bookmarks, null, 2));
}

function sampleBookmark(overrides = {}) {
  return {
    id: '1',
    url: 'https://example.com',
    title: 'Ejemplo',
    tags: ['web', 'demo'],
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'bookmarks-test-'));
  filePath = path.join(tmpDir, 'bookmarks.json');
  await fs.writeFile(filePath, '[]');
  app = createApp(filePath);
});

afterEach(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('GET /bookmarks', () => {
  test('devuelve lista vacía cuando no hay marcadores', async () => {
    const res = await request(app).get('/bookmarks').expect(200);
    assert.deepEqual(res.body, []);
  });

  test('devuelve todos los marcadores', async () => {
    const data = [
      sampleBookmark(),
      sampleBookmark({ id: '2', title: 'Otro', url: 'https://example.org', tags: ['docs'] }),
    ];
    await seed(data);

    const res = await request(app).get('/bookmarks').expect(200);
    assert.equal(res.body.length, 2);
    assert.deepEqual(res.body, data);
  });

  test('filtra por ?tag=xxx', async () => {
    await seed([
      sampleBookmark(),
      sampleBookmark({ id: '2', title: 'Otro', tags: ['docs'] }),
      sampleBookmark({ id: '3', title: 'Tercero', tags: ['web', 'docs'] }),
    ]);

    const res = await request(app).get('/bookmarks?tag=web').expect(200);
    assert.equal(res.body.length, 2);
    assert.ok(res.body.every((b) => b.tags.includes('web')));

    const resDocs = await request(app).get('/bookmarks?tag=docs').expect(200);
    assert.equal(resDocs.body.length, 2);

    const resNone = await request(app).get('/bookmarks?tag=inexistente').expect(200);
    assert.deepEqual(resNone.body, []);
  });
});

describe('GET /bookmarks/:id', () => {
  test('devuelve el marcador indicado', async () => {
    await seed([sampleBookmark()]);

    const res = await request(app).get('/bookmarks/1').expect(200);
    assert.equal(res.body.id, '1');
    assert.equal(res.body.title, 'Ejemplo');
    assert.equal(res.body.url, 'https://example.com');
    assert.deepEqual(res.body.tags, ['web', 'demo']);
    assert.ok(res.body.createdAt);
  });

  test('responde 404 si el id no existe', async () => {
    await seed([sampleBookmark()]);

    const res = await request(app).get('/bookmarks/no-existe').expect(404);
    assert.ok(res.body.error);
  });
});

describe('POST /bookmarks', () => {
  test('crea un marcador y responde 201', async () => {
    const payload = { url: 'https://nodejs.org', title: 'Node.js', tags: ['js', 'backend'] };

    const res = await request(app).post('/bookmarks').send(payload).expect(201);
    assert.ok(res.body.id);
    assert.equal(res.body.url, payload.url);
    assert.equal(res.body.title, payload.title);
    assert.deepEqual(res.body.tags, payload.tags);
    assert.ok(res.body.createdAt);
    assert.ok(!Number.isNaN(Date.parse(res.body.createdAt)));

    // Persistencia en el fichero
    const onDisk = JSON.parse(await fs.readFile(filePath, 'utf-8'));
    assert.equal(onDisk.length, 1);
    assert.equal(onDisk[0].id, res.body.id);

    // Y es recuperable vía GET
    const fetched = await request(app).get(`/bookmarks/${res.body.id}`).expect(200);
    assert.deepEqual(fetched.body, res.body);
  });

  test('tags es opcional y por defecto []', async () => {
    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Sin tags' })
      .expect(201);
    assert.deepEqual(res.body.tags, []);
  });

  test('responde 400 si la URL no es válida', async () => {
    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'no-es-una-url', title: 'Válido' })
      .expect(400);
    assert.ok(res.body.error);
  });

  test('responde 400 si falta la URL', async () => {
    const res = await request(app).post('/bookmarks').send({ title: 'Válido' }).expect(400);
    assert.ok(res.body.error);
  });

  test('responde 400 si falta el título', async () => {
    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com' })
      .expect(400);
    assert.ok(res.body.error);
  });

  test('responde 400 si el título está vacío', async () => {
    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: '   ' })
      .expect(400);
    assert.ok(res.body.error);
  });

  test('responde 400 si tags no es un array de strings', async () => {
    const res = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Ok', tags: 'no-array' })
      .expect(400);
    assert.ok(res.body.error);

    const res2 = await request(app)
      .post('/bookmarks')
      .send({ url: 'https://example.com', title: 'Ok', tags: [123] })
      .expect(400);
    assert.ok(res2.body.error);
  });

  test('responde 400 si no se envía cuerpo', async () => {
    const res = await request(app).post('/bookmarks').send({}).expect(400);
    assert.ok(res.body.error);
  });
});

describe('PUT /bookmarks/:id', () => {
  test('actualiza un marcador existente conservando id y createdAt', async () => {
    await seed([sampleBookmark()]);

    const payload = { url: 'https://actualizado.example.com', title: 'Actualizado', tags: ['nuevo'] };
    const res = await request(app).put('/bookmarks/1').send(payload).expect(200);
    assert.equal(res.body.id, '1');
    assert.equal(res.body.url, payload.url);
    assert.equal(res.body.title, payload.title);
    assert.deepEqual(res.body.tags, ['nuevo']);
    assert.equal(res.body.createdAt, '2026-01-01T00:00:00.000Z');

    const fetched = await request(app).get('/bookmarks/1').expect(200);
    assert.equal(fetched.body.title, 'Actualizado');
  });

  test('responde 400 si la URL no es válida', async () => {
    await seed([sampleBookmark()]);

    const res = await request(app)
      .put('/bookmarks/1')
      .send({ url: 'basura', title: 'Ok' })
      .expect(400);
    assert.ok(res.body.error);
  });

  test('responde 400 si falta el título', async () => {
    await seed([sampleBookmark()]);

    const res = await request(app)
      .put('/bookmarks/1')
      .send({ url: 'https://example.com' })
      .expect(400);
    assert.ok(res.body.error);
  });

  test('responde 404 si el id no existe', async () => {
    const res = await request(app)
      .put('/bookmarks/no-existe')
      .send({ url: 'https://example.com', title: 'Ok' })
      .expect(404);
    assert.ok(res.body.error);
  });
});

describe('DELETE /bookmarks/:id', () => {
  test('elimina un marcador existente (204)', async () => {
    await seed([sampleBookmark(), sampleBookmark({ id: '2' })]);

    await request(app).delete('/bookmarks/1').expect(204);

    await request(app).get('/bookmarks/1').expect(404);
    const list = await request(app).get('/bookmarks').expect(200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].id, '2');

    const onDisk = JSON.parse(await fs.readFile(filePath, 'utf-8'));
    assert.equal(onDisk.length, 1);
  });

  test('responde 404 si el id no existe', async () => {
    const res = await request(app).delete('/bookmarks/no-existe').expect(404);
    assert.ok(res.body.error);
  });
});
