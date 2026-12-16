// Tests de la API de marcadores: node:test + supertest.
// Cubren todos los endpoints y los errores 400 y 404.

const { describe, test, beforeEach, afterEach } = require('node:test');
const supertest = require('supertest');
const fs = require('fs');
const path = require('path');

const createApp = require('../src/app');
const BookmarkRepository = require('../src/repositories/bookmarkRepository');

// fichero de prueba para no interferir con data/bookmarks.json
const TEST_FILE = path.join(__dirname, '..', 'test', 'fixtures', 'bookmarks.json');

// Semilla inicial: 2 marcadores con known ids y tags.
const SEED = [
  {
    id: 'seed-1',
    url: 'https://example.com/articulo-1',
    title: 'Articulo uno',
    tags: ['tech', 'news'],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'seed-2',
    url: 'https://example.com/receta',
    title: 'Receta de cocina',
    tags: ['cooking'],
    createdAt: '2026-02-01T00:00:00.000Z',
  },
];

// Repositorio指向 el fichero de prueba.
const repository = new BookmarkRepository(TEST_FILE);

beforeEach(() => {
  fs.mkdirSync(path.dirname(TEST_FILE), { recursive: true });
  fs.writeFileSync(TEST_FILE, JSON.stringify(SEED, null, 2));
});

afterEach(() => {
  if (fs.existsSync(TEST_FILE)) {
    fs.unlinkSync(TEST_FILE);
  }
});

// Instancia la app con el repositorio de prueba para cada test.
const app = createApp(repository);

describe('GET /bookmarks', () => {
  test('devuelve la lista de todos los marcadores', async () => {
    const res = await supertest(app).get('/bookmarks');
    assertStatus(res, 200);

    assertArrayLength(res.body, 2);
    assertId(res.body[0], 'seed-1');
    assertId(res.body[1], 'seed-2');
  });

  test('filtra por tag (?tag=xxx)', async () => {
    const res = await supertest(app).get('/bookmarks?tag=cooking');
    assertStatus(res, 200);

    assertArrayLength(res.body, 1);
    assertString(res.body[0].title, 'Receta de cocina');
  });

  test('filtra por tag inexistente devuelve lista vacia', async () => {
    const res = await supertest(app).get('/bookmarks?tag=noexiste');
    assertStatus(res, 200);

    assertArrayLength(res.body, 0);
  });
});

describe('GET /bookmarks/:id', () => {
  test('devuelve un marcador existente', async () => {
    const res = await supertest(app).get('/bookmarks/seed-1');
    assertStatus(res, 200);

    assertString(res.body.url, 'https://example.com/articulo-1');
    assertArray(res.body.tags, ['tech', 'news']);
  });

  test('devuelve 404 si el id no existe', async () => {
    const res = await supertest(app).get('/bookmarks/id-inexistente');
    assertStatus(res, 404);
    assertContains(res.body.error, 'no encontrado');
  });
});

describe('POST /bookmarks', () => {
  test('crea un marcador valido y lo persiste', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({
        url: 'https://new.example.com/page',
        title: 'Nuevo marcador',
        tags: ['dev'],
      });
    assertStatus(res, 201);

    assertString(res.body.url, 'https://new.example.com/page');
    assertString(res.body.title, 'Nuevo marcador');
    assertArray(res.body.tags, ['dev']);
    assertDefined(res.body.id);
    assertDefined(res.body.createdAt);

    // la persistencia debe reflejarlo en el fichero
    const stored = repository.load();
    assertArrayLength(stored, 3);
  });

  test('crea un marcador sin tags (default [])', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://x.com', title: 'Sin tags' });
    assertStatus(res, 201);
    assertArray(res.body.tags, []);
  });

  test('devuelve 400 si la url no es valida', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'not-a-url', title: 'Test' });
    assertStatus(res, 400);
    assertContains(res.body.error, 'URL');
  });

  test('devuelve 400 si falta el title', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://x.com', title: '' });
    assertStatus(res, 400);
    assertContains(res.body.error, 'title');
  });

  test('devuelve 400 si title no es string', async () => {
    const res = await supertest(app)
      .post('/bookmarks')
      .send({ url: 'https://x.com', title: null });
    assertStatus(res, 400);
    assertContains(res.body.error, 'title');
  });
});

describe('PUT /bookmarks/:id', () => {
  test('actualiza un marcador existente', async () => {
    const res = await supertest(app)
      .put('/bookmarks/seed-2')
      .send({ url: 'https://example.com/receta-v2', title: 'Receta v2', tags: ['cooking', 'blog'] });
    assertStatus(res, 200);

    assertString(res.body.url, 'https://example.com/receta-v2');
    assertString(res.body.title, 'Receta v2');
    assertArray(res.body.tags, ['cooking', 'blog']);

    // la persistencia refleja el cambio
    const stored = repository.load();
    const updated = stored.find((b) => b.id === 'seed-2');
    assertString(updated.title, 'Receta v2');
  });

  test('devuelve 404 si el id no existe', async () => {
    const res = await supertest(app)
      .put('/bookmarks/id-inexistente')
      .send({ url: 'https://x.com', title: 'X' });
    assertStatus(res, 404);
    assertContains(res.body.error, 'no encontrado');
  });

  test('devuelve 400 si la url no es valida', async () => {
    const res = await supertest(app)
      .put('/bookmarks/seed-1')
      .send({ url: 'bad-url', title: 'X' });
    assertStatus(res, 400);
    assertContains(res.body.error, 'URL');
  });

  test('devuelve 400 si falta el title', async () => {
    const res = await supertest(app)
      .put('/bookmarks/seed-1')
      .send({ url: 'https://x.com', title: '' });
    assertStatus(res, 400);
    assertContains(res.body.error, 'title');
  });
});

describe('DELETE /bookmarks/:id', () => {
  test('elimina un marcador existente y responde 204', async () => {
    const res = await supertest(app).delete('/bookmarks/seed-1');
    assertStatus(res, 204);

    // la lista ahora solo tiene 1 marcador
    const listRes = await supertest(app).get('/bookmarks');
    assertStatus(listRes, 200);
    assertArrayLength(listRes.body, 1);
    assertId(listRes.body[0], 'seed-2');
  });

  test('devuelve 404 si el id no existe', async () => {
    const res = await supertest(app).delete('/bookmarks/id-inexistente');
    assertStatus(res, 404);
    assertContains(res.body.error, 'no encontrado');
  });
});

// Helpers de assertion (solo para los tests, no parte de la API).

function assertStatus(res, expected) {
  if (res.status !== expected) {
    throw new Error(`esperado status ${expected}, recibi ${res.status}`);
  }
}

function assertArrayLength(body, expectedLen) {
  if (!Array.isArray(body) || body.length !== expectedLen) {
    throw new Error(`esperado array de length ${expectedLen}`);
  }
}

function assertArray(body, expected) {
  if (!Array.isArray(body) || JSON.stringify(body) !== JSON.stringify(expected)) {
    throw new Error(`esperado array ${JSON.stringify(expected)}`);
  }
}

function assertString(actual, expected) {
  if (typeof actual !== 'string' || actual !== expected) {
    throw new Error(`esperado '${expected}'`);
  }
}

function assertId(item, expected) {
  if (item.id !== expected) {
    throw new Error(`esperado id '${expected}'`);
  }
}

function assertDefined(value) {
  if (value === undefined || value === null) {
    throw new Error('esperado valor definido');
  }
}

function assertContains(str, substring) {
  if (typeof str !== 'string' || !str.includes(substring)) {
    throw new Error(`esperado contenido '${substring}'`);
  }
}