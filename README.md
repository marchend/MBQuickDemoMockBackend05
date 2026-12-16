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
