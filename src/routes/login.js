const express = require('express');

const customer = require('../fixtures/customer');
const { MESSAGES, sendError } = require('../lib/errors');

const router = express.Router();

// POST /api/login
//
// Validation order is a hard requirement: required-fields check first (400),
// credential check second (401). Username matching is case-insensitive and
// trims surrounding whitespace; password matching is exact. Both failure
// modes (unknown username vs. wrong password) return the identical 401 body
// so a caller can't distinguish them. No credential/token literal lives
// here — everything comes from the fixture module.
router.post('/login', (req, res) => {
  const body = req.body || {};
  const { username, password } = body;

  const hasUsername = typeof username === 'string' && username.trim().length > 0;
  const hasPassword = typeof password === 'string' && password.length > 0;

  if (!hasUsername || !hasPassword) {
    return sendError(res, 400, MESSAGES.REQUIRED_FIELDS);
  }

  const normalizedUsername = username.trim().toLowerCase();
  const expectedUsername = customer.username.trim().toLowerCase();
  const usernameMatches = normalizedUsername === expectedUsername;
  const passwordMatches = password === customer.password;

  if (!usernameMatches || !passwordMatches) {
    return sendError(res, 401, MESSAGES.INVALID_CREDENTIALS);
  }

  return res.status(200).json({
    token: customer.token,
    customerId: customer.customerId,
    firstName: customer.firstName,
  });
});

module.exports = router;
