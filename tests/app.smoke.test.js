'use strict';

const request = require('supertest');
const app = require('../app');

describe('app smoke test', () => {
  test('GET on an unknown route returns 404 with the shared error shape', async () => {
    const res = await request(app).get('/definitely-not-a-route');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
    expect(typeof res.body.error).toBe('string');
    expect(res.body.error.length).toBeGreaterThan(0);
  });
});
