import express from 'express';
import bookmarksRouter from './routes/bookmarks.routes.js';

const app = express();

app.use(express.json());

app.use('/bookmarks', bookmarksRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Central error handler. Express 5 forwards rejected promises from handlers here.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  const statusCode = error.statusCode ?? error.status ?? 500;

  if (statusCode >= 500) {
    console.error(error);
    res.status(statusCode).json({ error: 'Internal server error' });
    return;
  }

  res.status(statusCode).json({ error: error.message });
});

export default app;
