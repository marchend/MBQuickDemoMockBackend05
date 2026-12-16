'use strict';

const express = require('express');
const request = require('supertest');
const { notFoundHandler, errorHandler, toHttpStatus } = require('../src/errors');

/**
 * Minimal stand-in for an Express response: records the status and JSON body
 * so `errorHandler` can be unit-tested without a server.
 */
function fakeRes({ headersSent = false } = {}) {
  const res = {
    headersSent,
    statusCode: null,
    body: null,
  };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload) => {
    res.body = payload;
    return res;
  };
  return res;
}

describe('errorHandler: status resolution', () => {
  test('uses err.status when it is a valid HTTP error status', () => {
    const res = fakeRes();
    errorHandler(Object.assign(new Error('teapot'), { status: 418 }), {}, res, jest.fn());

    expect(res.statusCode).toBe(418);
    expect(res.body).toEqual({ error: 'teapot' });
  });

  test('falls back to err.statusCode when err.status is absent', () => {
    const res = fakeRes();
    errorHandler(Object.assign(new Error('nope'), { statusCode: 403 }), {}, res, jest.fn());

    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: 'nope' });
  });

  test('defaults to 500 when the error carries no status at all', () => {
    const res = fakeRes();
    errorHandler(new Error('boom'), {}, res, jest.fn());

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: 'boom' });
  });

  test('defaults the message when the error carries none', () => {
    const res = fakeRes();
    errorHandler(new Error(''), {}, res, jest.fn());

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: 'Internal Server Error' });
  });

  test.each([
    ['a non-numeric Node system code', 'ECONNREFUSED'],
    ['a non-HTTP number', 12345],
    ['a success status', 200],
    ['a non-integer', 404.5],
  ])('clamps %s to 500', (_label, status) => {
    const res = fakeRes();
    errorHandler(Object.assign(new Error('bad status'), { status }), {}, res, jest.fn());

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: 'bad status' });
  });

  test('toHttpStatus tolerates a null error', () => {
    expect(toHttpStatus(null)).toBe(500);
  });
});

describe('errorHandler: response already started', () => {
  test('delegates to next(err) instead of writing a second time', () => {
    const res = fakeRes({ headersSent: true });
    const next = jest.fn();
    const err = new Error('too late');

    errorHandler(err, {}, res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.statusCode).toBeNull();
    expect(res.body).toBeNull();
  });
});

describe('errorHandler: mounted in an Express app', () => {
  function buildApp() {
    const app = express();

    app.get('/boom', () => {
      throw Object.assign(new Error('deliberate failure'), { status: 503 });
    });

    app.get('/unspecified', () => {
      throw new Error('something went wrong');
    });

    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
  }

  test('a throwing route responds with the shared error shape and its status', async () => {
    const res = await request(buildApp()).get('/boom');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ error: 'deliberate failure' });
  });

  test('a throwing route without a status responds 500 in the shared shape', async () => {
    const res = await request(buildApp()).get('/unspecified');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'something went wrong' });
  });
});
