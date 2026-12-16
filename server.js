/**
 * Boots the HTTP server. Kept separate from app.js so the app itself stays
 * testable in-process (supertest drives app.js directly, no socket).
 */

'use strict';

const app = require('./app');

const port = process.env.PORT || 3000;

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Mock Backend listening on port ${port}`);
});
