// hola , maholo
import http from 'http';

const PORT = 3001;

function movingAverage(arr, windowSize) {
  if (!Array.isArray(arr)) {
    throw new Error('Expected an array');
  }
  if (typeof windowSize !== 'number' || windowSize <= 0) {
    throw new Error('Window size must be a positive number');
  }
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const slice = arr.slice(start, i + 1);
    const avg = slice.reduce((sum, val) => sum + val, 0) / slice.length;
    result.push(Math.round(avg * 10000) / 10000); // round to 4 decimals
  }
  return result;
}

const server = http.createServer((req, res) => {
  if (req.url === '/moving-average' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { array, window: windowSize } = JSON.parse(body);

        if (!array || !Array.isArray(array)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid or missing "array" parameter' }));
          return;
        }

        const window = typeof windowSize === 'number' && windowSize > 0
          ? Math.floor(windowSize)
          : 1;

        const result = movingAverage(array, window);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          input: array,
          windowSize: window,
          movingAverage: result,
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('OK');
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found. Try POST /moving-average' }));
});

export { server };

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}
