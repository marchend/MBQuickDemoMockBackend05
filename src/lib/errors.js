// Shared error shape helper: every error response is `{ "error": "<message>" }`
// with a matching HTTP status code. Keeping message text here (not duplicated
// literals in both the route and the app-level body-parser error handler)
// means the two can never drift apart.
const MESSAGES = {
  // Login-specific wording. Only POST /api/login may answer with this.
  REQUIRED_FIELDS: 'Username and password are required.',
  INVALID_CREDENTIALS: 'Incorrect username or password.',
  // Route-neutral wording for app-level failures (body parsing, routing,
  // unhandled faults), so a non-login endpoint never answers with
  // credential-shaped copy.
  MALFORMED_JSON: 'Malformed JSON body.',
  PAYLOAD_TOO_LARGE: 'Request body is too large.',
  BAD_REQUEST: 'Request could not be processed.',
  NOT_FOUND: 'Not found',
  INTERNAL_ERROR: 'Internal server error.',
};

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

module.exports = { MESSAGES, sendError };
