# MBQuickDemoMockBackend05

Acme Bank mock backend — a plain Node.js/Express service that backs the iOS
demo app. There is no database, no real identity provider: a single
hard-coded demo customer (`src/fixtures/customer.js`) is the entire dataset.

## Requirements

- Node.js 20 LTS

## Getting started

```sh
npm install
npm start      # serves on PORT (defaults to 3000)
```

Run the tests:

```sh
npm test
```

## Endpoints

### `POST /api/login`

Request body: `{ "username": "...", "password": "..." }`

- `200` — `{ "token": "...", "customerId": "...", "firstName": "..." }` on a
  correct, known username/password pair. Username matching is
  case-insensitive and trims surrounding whitespace; password matching is
  exact.
- `401` — `{ "error": "Incorrect username or password." }` for a wrong
  password or an unknown username (the two are indistinguishable).
- `400` — `{ "error": "Username and password are required." }` when either
  field is missing or empty, or the request body is missing/non-JSON.

Demo credentials live in `src/fixtures/customer.js`.

## Request/response conventions

Every error response is `{ "error": "<message>" }`, built through
`sendError` in `src/lib/errors.js` so the shape and wording can't drift.

- The JSON body parser is **not** gated on `Content-Type`: a valid JSON body
  is parsed whatever header it arrives under, so a client header mistake
  isn't reported as a credential error.
- Login's `"Username and password are required."` wording is scoped to
  `POST /api/login`. Malformed JSON posted to any other `/api` path answers
  `400 { "error": "Malformed JSON body." }`.
- Body-parser failures keep their own status rather than collapsing into a
  500: a body over the 100kb limit is `413 { "error": "Request body is too
  large." }`, other client-side parse problems (e.g. an unsupported charset)
  are `4xx { "error": "Request could not be processed." }`. Only a genuine
  server fault returns `500 { "error": "Internal server error." }`.
- An unmatched path returns `404 { "error": "Not found" }`.
