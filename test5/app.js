const express = require('express');
const bookmarksRoutes = require('./src/routes/bookmarksRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/bookmarks', bookmarksRoutes);

let server;

if (require.main === module) {
  server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = { app, server };
