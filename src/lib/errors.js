// Shared error shape helper: every error response is `{ "error": "<message>" }`
// with a matching HTTP status code. Keeping message text here (not duplicated
// literals in both the route and the app-level body-parser error handler)
// means the two can never drift apart.
const MESSAGES = {
  REQUIRED_FIELDS: 'Username and password are required.',
  INVALID_CREDENTIALS: 'Incorrect username or password.',
};

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

module.exports = { MESSAGES, sendError };
