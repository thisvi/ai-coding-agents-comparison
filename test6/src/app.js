import express from 'express';
import bookmarksRoutes from './routes/bookmarks.routes.js';

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use('/bookmarks', bookmarksRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

export default app;
