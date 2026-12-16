/**
 * Single source of truth for all demo data served by the Mock Backend.
 *
 * Route-handler stories (login, home, etc.) MUST import and read from this
 * module rather than hard-coding any of these values. A test
 * (tests/fixtures.test.js) walks every `.js` file in the repository and
 * enforces that the literal customer id "cust-1002" does not appear outside
 * this module and the tests directory — new route files are covered
 * automatically, with no list to remember to extend.
 *
 * Field names here are the wire names: fixtures are serialised verbatim into
 * API payloads, so route handlers never rename a field by hand. The customer's
 * identifier is therefore `customerId` (as spelled in the API spec), not `id`.
 */

'use strict';

// The one demo customer. `customerId` is the wire name from the API spec; the
// accounts below reference it under the same key.
const customer = {
  customerId: 'cust-1002',
  username: 'bankuser.one@acmebank.com',
  password: 'Password123',
  firstName: 'Bankuser',
  lastName: 'One',
  phoneNumber: '+1-647-555-0198',
  authProvider: 'Okta',
  token: 'mock-token-cust-1002',
};

// The four demo accounts, in display order.
const accounts = [
  {
    id: 'acct-11',
    customerId: 'cust-1002',
    nickname: 'Everyday Chequing',
    type: 'CHEQUING',
    accountNumberLast4: '3310',
    currency: 'CAD',
    balance: 4821.57,
  },
  {
    id: 'acct-12',
    customerId: 'cust-1002',
    nickname: 'Rainy Day Savings',
    type: 'SAVINGS',
    accountNumberLast4: '7765',
    currency: 'CAD',
    balance: 12500.0,
  },
  {
    id: 'acct-13',
    customerId: 'cust-1002',
    nickname: 'Cashback Mastercard',
    type: 'CREDIT',
    accountNumberLast4: '4490',
    currency: 'CAD',
    balance: -618.42,
    availableCredit: 4381.58,
  },
  {
    id: 'acct-14',
    customerId: 'cust-1002',
    nickname: 'TFSA Investment',
    type: 'INVESTMENT',
    accountNumberLast4: '8821',
    currency: 'CAD',
    balance: 18340.22,
  },
];

// The five demo transactions, most recent first (txn-105 ... txn-101).
const transactions = [
  {
    id: 'txn-105',
    accountId: 'acct-13',
    description: 'Grocery Store Purchase',
    amount: -243.1,
    postedDate: '2024-05-20',
  },
  {
    id: 'txn-104',
    accountId: 'acct-11',
    description: 'Payroll Deposit',
    amount: 2450.0,
    postedDate: '2024-05-18',
  },
  {
    id: 'txn-103',
    accountId: 'acct-12',
    description: 'Interest Payment',
    amount: 12.45,
    postedDate: '2024-05-15',
  },
  {
    id: 'txn-102',
    accountId: 'acct-14',
    description: 'Dividend Reinvestment',
    amount: 88.3,
    postedDate: '2024-05-10',
  },
  {
    id: 'txn-101',
    accountId: 'acct-11',
    description: 'Coffee Shop',
    amount: -6.75,
    postedDate: '2024-05-05',
  },
];

module.exports = {
  customer,
  accounts,
  transactions,
};
