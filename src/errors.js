/**
 * Shared error-response shape for the whole service: every error path —
 * the 404 catch-all and the generic error-handling middleware — responds
 * with `{ "error": "<message>" }` and the matching HTTP status code, so
 * clients only ever need to handle one error shape.
 */

'use strict';

/**
 * Send a JSON error response in the shared shape.
 * @param {import('express').Response} res
 * @param {number} status HTTP status code.
 * @param {string} message Human-readable error message.
 */
function sendError(res, status, message) {
  res.status(status).json({ error: message });
}

/**
 * Express catch-all 404 handler (mounted after all routes).
 */
function notFoundHandler(req, res) {
  sendError(res, 404, `Not Found: ${req.method} ${req.originalUrl}`);
}

/**
 * Resolve the HTTP status code to report for an error.
 *
 * `err.status` / `err.statusCode` are taken from the error only when they are
 * a real HTTP error status; anything else (Node system errors carry values
 * like `'ECONNREFUSED'`, and a stray 200 would claim success for a failure)
 * falls back to 500 rather than making `res.status()` throw.
 *
 * @param {*} err
 * @returns {number} An integer in the 400-599 range.
 */
function toHttpStatus(err) {
  const status = (err && (err.status || err.statusCode)) || 500;
  return Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500;
}

/**
 * Express error-handling middleware (must be mounted last, with 4 args so
 * Express recognizes it as an error handler).
 *
 * When the response has already begun (a handler that writes and then throws)
 * the shared error shape can no longer be sent, so the error is delegated to
 * Express's default handler, which closes the connection. Writing anyway
 * would throw ERR_HTTP_HEADERS_SENT out of this middleware.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  const message = (err && err.message) || 'Internal Server Error';
  sendError(res, toHttpStatus(err), message);
}

module.exports = {
  sendError,
  toHttpStatus,
  notFoundHandler,
  errorHandler,
};
