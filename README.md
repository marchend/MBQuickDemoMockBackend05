# MBQuickDemoMockBackend05

Mock Backend service for the AcmeBank iOS demo app — a standalone Node.js/Express
HTTP service backed by a single fixture-data module (one demo customer, four
accounts, five transactions). This repository currently scaffolds the service
shell (app/server split, fixtures, shared error shape, tests, CI); route
business logic (`/api/login`, `/api/home`, etc.) is delivered in later stories.

## Prerequisites

- Node.js 20 (or later)

## Getting started

Clone the repository, then from its root:

```bash
npm install
```

### Run the server

```bash
npm start
```

This starts the server on port `3000` by default. To run on a different
port, set the `PORT` environment variable:

```bash
PORT=4001 npm start
```

### Run the tests

```bash
npm test
```

This runs the Jest/supertest test suite, which drives the Express app
in-process (no server needs to be running first).
