import { describe, it } from 'node:test';
import assert from 'node:assert';
import http from 'http';

const BASE = 'http://localhost:3001';

function post(urlPath, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data || {});
    const req = http.request(
      {
        hostname: 'localhost',
        port: 3001,
        path: urlPath,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': body.length },
      },
      (res) => {
        let chunks = '';
        res.on('data', (c) => (chunks += c));
        res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(chunks) }));
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

describe('REST API Tests', () => {
  it('returns moving average for a valid array with window=2', async () => {
    const res = await post('/moving-average', { array: [1, 2, 3, 4, 5], window: 2 });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.movingAverage, [1, 1.5, 2.5, 3.5, 4.5]);
    assert.strictEqual(res.body.windowSize, 2);
  });

  it('returns moving average with default window=1 when not specified', async () => {
    const res = await post('/moving-average', { array: [10, 20, 30] });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.movingAverage, [10, 20, 30]);
  });

  it('returns moving average for window=3', async () => {
    const res = await post('/moving-average', { array: [1, 2, 3, 4, 5], window: 3 });
    assert.strictEqual(res.status, 200);
    // Window hits only as they grow: [1/1, (1+2)/2, (1+2+3)/3, (2+3+4)/3, (3+4+5)/3]
    const expected = [1, 1.5, 2, 3, 4];
    assert.deepStrictEqual(res.body.movingAverage, expected);
  });

  it('handles empty array', async () => {
    const res = await post('/moving-average', { array: [] });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.movingAverage, []);
  });

  it('handles single element', async () => {
    const res = await post('/moving-average', { array: [42] });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.movingAverage, [42]);
  });

  it('returns 400 error when no array is sent', async () => {
    const res = await post('/moving-average', {});
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.error);
  });

  it('returns 400 on malformed JSON', async () => {
    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          hostname: 'localhost',
          port: 3001,
          path: '/moving-average',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        (res) => {
          let chunks = '';
          res.on('data', (c) => (chunks += c));
          res.on('end', () => resolve({ status: res.statusCode, body: chunks }));
        }
      );
      req.on('error', reject);
      req.write('not-json');
      req.end();
    }).then((res) => {
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.includes('error'));
    });
  });

  it('health check returns OK', async () => {
    const result = await new Promise((resolve, reject) => {
      const req = http.request(
        { hostname: 'localhost', port: 3001, path: '/health', method: 'GET' },
        (res) => resolve(res.statusCode)
      );
      req.on('error', reject);
      req.end();
    });
    assert.strictEqual(result, 200);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await post('/unknown');
    assert.strictEqual(res.status, 404);
    assert.ok(res.body.error);
  });
});
