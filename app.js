/**
 * Builds and exports the configured Express app. This module never calls
 * `listen()` — that is `server.js`'s job — so tests can drive the app
 * in-process via supertest without opening a real socket.
 */

'use strict';

const express = require('express');
const { notFoundHandler, errorHandler } = require('./src/errors');

const app = express();

app.use(express.json());

// Route stories (login, home, etc.) mount their routers here in future PRs.
// No business routes are added in this scaffolding PR.

// Catch-all 404 for any route that isn't handled above.
app.use(notFoundHandler);

// Final error-handling middleware — must be registered last and with 4 args.
app.use(errorHandler);

module.exports = app;
