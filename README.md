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

## Continuous integration

`.github/workflows/mock-backend-ci.yml` is this repository's own CI gate: on
every pull request (and on pushes to `develop`) it runs `npm ci && npm test` on
Node 20, matching the `engines` constraint in `package.json`. It fails the run
when the suite fails, which is what makes "a fresh clone installs and its tests
pass" an enforced gate rather than an aspiration.

One step cannot be done from a workflow file: a repository admin must add the
`test (20.x)` check to the branch-protection rules for `develop` so a red run
blocks the merge. Until that is done the check reports its result but does not
gate anything.

The other workflow in this repo, `.github/workflows/ci.yml`, is a generic
stack-detecting runner that also executes `npm test`, but it documents itself
as non-blocking and never required — treat it as informational only.
