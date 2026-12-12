const express = require('express');
const BookmarksRepository = require('./bookmarksRepository');
const BookmarksService = require('./bookmarksService');
const createBookmarksRouter = require('./bookmarksRoutes');

function createApp(options = {}) {
  const repository = options.repository || new BookmarksRepository(options.filePath);
  const service = options.service || new BookmarksService(repository);

  const app = express();

  app.use(express.json());
  app.use('/bookmarks', createBookmarksRouter(service));

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found', message: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON', message: 'Invalid JSON' });
    }

    const status = err.status || err.statusCode || 500;
    const message = status >= 500 ? 'Internal server error' : err.message;
    return res.status(status).json({ error: message, message });
  });

  return app;
}

const app = createApp();

module.exports = app;
module.exports.createApp = createApp;
module.exports.default = app;
