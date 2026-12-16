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
 * Express error-handling middleware (must be mounted last, with 4 args so
 * Express recognizes it as an error handler).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  sendError(res, status, message);
}

module.exports = {
  sendError,
  notFoundHandler,
  errorHandler,
};
