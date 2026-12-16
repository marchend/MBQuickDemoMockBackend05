const request = require('supertest');

const app = require('../src/app');

const VALID_USERNAME = 'bankuser.one@acmebank.com';
const VALID_PASSWORD = 'Password123';

const SUCCESS_BODY = {
  token: 'mock-token-cust-1002',
  customerId: 'cust-1002',
  firstName: 'Bankuser',
};

const REQUIRED_FIELDS_ERROR = { error: 'Username and password are required.' };
const MALFORMED_JSON_ERROR = { error: 'Malformed JSON body.' };
const PAYLOAD_TOO_LARGE_ERROR = { error: 'Request body is too large.' };
const BAD_REQUEST_ERROR = { error: 'Request could not be processed.' };

// App-level behaviour that is not specific to the login contract: body-parser
// failures, status handling in the error middleware, and the 404 fallback.
describe('app-level body parsing and error handling', () => {
  describe('body-parser errors keep their own status', () => {
    test('a body over the 100kb default limit returns 413, not 500', async () => {
      const oversized = JSON.stringify({
        username: VALID_USERNAME,
        password: 'x'.repeat(200 * 1024),
      });

      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'application/json')
        .send(oversized);

      expect(res.status).toBe(413);
      expect(res.body).toEqual(PAYLOAD_TOO_LARGE_ERROR);
    });

    test('an unsupported charset returns 415, not 500', async () => {
      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'application/json; charset=iso-8859-1')
        .send(JSON.stringify({ username: VALID_USERNAME, password: VALID_PASSWORD }));

      expect(res.status).toBe(415);
      expect(res.body).toEqual(BAD_REQUEST_ERROR);
    });

    test('no error response leaks stack-trace-looking text', async () => {
      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'application/json')
        .send('{not valid json');

      expect(res.text).not.toMatch(/at \w+/);
    });
  });

  describe('malformed-JSON copy is scoped to the login route', () => {
    test('login answers malformed JSON with the pinned required-fields 400', async () => {
      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'application/json')
        .send('{not valid json');

      expect(res.status).toBe(400);
      expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
    });

    test('another /api path answers malformed JSON with route-neutral copy', async () => {
      const res = await request(app)
        .post('/api/accounts')
        .set('Content-Type', 'application/json')
        .send('{not valid json');

      expect(res.status).toBe(400);
      expect(res.body).toEqual(MALFORMED_JSON_ERROR);
      expect(res.body.error).not.toMatch(/password/i);
    });

    test('a query string does not break login-path detection', async () => {
      const res = await request(app)
        .post('/api/login?redirect=/home')
        .set('Content-Type', 'application/json')
        .send('{not valid json');

      expect(res.status).toBe(400);
      expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
    });
  });

  describe('JSON parsing is not gated on Content-Type', () => {
    test('a valid JSON credential body sent as text/plain still logs in', async () => {
      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'text/plain')
        .send(JSON.stringify({ username: VALID_USERNAME, password: VALID_PASSWORD }));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(SUCCESS_BODY);
    });

    test('a form-encoded body is still a parse failure and returns 400', async () => {
      const res = await request(app)
        .post('/api/login')
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .send(`username=${VALID_USERNAME}&password=${VALID_PASSWORD}`);

      expect(res.status).toBe(400);
      expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
    });
  });

  describe('unmatched routes', () => {
    test('an unknown path returns the shared 404 error shape', async () => {
      const res = await request(app).get('/api/nope');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Not found' });
    });
  });
});
