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
const INVALID_CREDENTIALS_ERROR = { error: 'Incorrect username or password.' };

describe('POST /api/login', () => {
  test('exact correct credentials return 200 with the exact success body', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME, password: VALID_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(SUCCESS_BODY);
  });

  test('whitespace-padded, mixed-case username with correct password returns 200', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: '  BANKUSER.ONE@AcmeBank.com  ', password: VALID_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(SUCCESS_BODY);
  });

  test('correct username with trailing-space password variant returns 401', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME, password: `${VALID_PASSWORD} ` });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_ERROR);
  });

  test('correct username with case-differing password variant returns 401', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME, password: VALID_PASSWORD.toLowerCase() });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_ERROR);
  });

  test('unknown username returns the identical 401 body (no distinguishable signal)', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'nobody@acmebank.com', password: VALID_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_ERROR);
  });

  test('missing username key returns 400 with the required-fields error', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('missing password key returns 400 with the required-fields error', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('empty-string username returns 400 with the required-fields error', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: '', password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('empty-string password returns 400 with the required-fields error', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME, password: '' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('a whitespace-only username is treated as empty and returns 400', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: '   ', password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('missing body entirely returns 400, never a 500', async () => {
    const res = await request(app).post('/api/login');

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
  });

  test('non-JSON body returns 400, never a 500 or stack trace', async () => {
    const res = await request(app)
      .post('/api/login')
      .set('Content-Type', 'application/json')
      .send('{not valid json');

    expect(res.status).toBe(400);
    expect(res.body).toEqual(REQUIRED_FIELDS_ERROR);
    expect(res.text).not.toMatch(/at \w+/); // no stack-trace-looking text leaked
  });

  test('the wrong-password 401 body is byte-for-byte identical to the unknown-user 401 body', async () => {
    const wrongPassword = await request(app)
      .post('/api/login')
      .send({ username: VALID_USERNAME, password: 'nope' });
    const unknownUser = await request(app)
      .post('/api/login')
      .send({ username: 'nobody@acmebank.com', password: VALID_PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownUser.status).toBe(401);
    expect(JSON.stringify(wrongPassword.body)).toBe(JSON.stringify(unknownUser.body));
  });
});
