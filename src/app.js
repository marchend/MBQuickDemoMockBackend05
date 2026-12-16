const express = require('express');

const loginRouter = require('./routes/login');
const { MESSAGES, sendError } = require('./lib/errors');

// Full path of the only endpoint whose error copy is credential-shaped.
// Compared against the original URL because express.json() fails before any
// router runs, so the app-level error handler is the only place that can map
// a parse failure onto a response.
const LOGIN_PATH = '/api/login';

// Creates and exports the Express app WITHOUT calling listen(), so tests can
// drive it in-process via supertest with no socket opened. src/server.js is
// the thin entry point that actually calls listen() on process.env.PORT.
const app = express();

// Header-agnostic on purpose. express.json()'s default content-type gating
// only parses `application/json`, so a client that posts a correct JSON
// credential body under `text/plain`, `application/x-www-form-urlencoded`, or
// no Content-Type at all would have it silently dropped (`req.body = {}`) and
// get back a credential-shaped 400 for what is really a header mistake — the
// slowest kind of demo bug to diagnose. This repo cannot see the iOS client,
// so the parser accepts any content type and lets the body itself decide:
// valid JSON parses, anything else raises entity.parse.failed and is mapped to
// a 400 below. No status contract changes; the gating only ever becomes more
// forgiving. Restore the default by dropping the `type` option if the client
// is ever confirmed to always send `application/json`.
app.use(express.json({ type: () => true }));

app.use('/api', loginRouter);

// Anything not matched by a mounted route. Goes through sendError like every
// other error response so the `{ "error": "..." }` shape can't drift.
app.use((req, res) => {
  return sendError(res, 404, MESSAGES.NOT_FOUND);
});

// Path the request was made to, without any query string. req.url can have
// been rewritten by router dispatch, so originalUrl is the reliable source.
function requestPath(req) {
  return String((req && (req.originalUrl || req.url)) || '').split('?')[0];
}

// Error-handling middleware must be registered last and take 4 args.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // express.json() throws a SyntaxError (err.type === 'entity.parse.failed')
  // when the body is non-JSON. On the login route that keeps answering the
  // pinned 400 "required fields" contract; every other path gets the
  // route-neutral wording, so §2's dependent endpoints under /api never
  // answer malformed JSON with login's credential copy.
  if (err && err.type === 'entity.parse.failed') {
    const message =
      requestPath(req) === LOGIN_PATH ? MESSAGES.REQUIRED_FIELDS : MESSAGES.MALFORMED_JSON;
    return sendError(res, 400, message);
  }

  // Body-parser errors carry their own status (entity.too.large -> 413,
  // charset/encoding problems -> 415). Honour a client-error status instead
  // of collapsing it into a 500, which would report the caller's mistake as
  // a server fault. Messages stay fixed constants so nothing from the
  // underlying error object (stack, body excerpt) can leak.
  const status = err && (err.status || err.statusCode);
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    const message = status === 413 ? MESSAGES.PAYLOAD_TOO_LARGE : MESSAGES.BAD_REQUEST;
    return sendError(res, status, message);
  }

  return sendError(res, 500, MESSAGES.INTERNAL_ERROR);
});

module.exports = app;
