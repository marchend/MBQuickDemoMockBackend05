const express = require('express');

const loginRouter = require('./routes/login');
const { MESSAGES } = require('./lib/errors');

// Creates and exports the Express app WITHOUT calling listen(), so tests can
// drive it in-process via supertest with no socket opened. src/server.js is
// the thin entry point that actually calls listen() on process.env.PORT.
const app = express();

app.use(express.json());

app.use('/api', loginRouter);

// Anything not matched by a mounted route.
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error-handling middleware must be registered last and take 4 args.
// express.json() throws a SyntaxError (err.type === 'entity.parse.failed')
// when the body is missing/non-JSON; route that into the same 400
// "required fields" contract instead of letting it fall through to a 500.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: MESSAGES.REQUIRED_FIELDS });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

module.exports = app;
