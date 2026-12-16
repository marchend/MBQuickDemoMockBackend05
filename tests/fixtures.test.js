'use strict';

const fs = require('fs');
const path = require('path');
const { customer, accounts, transactions } = require('../src/data/fixtures');

describe('fixtures: customer', () => {
  test('matches the spec exactly', () => {
    expect(customer).toEqual({
      id: 'cust-1002',
      username: 'bankuser.one@acmebank.com',
      password: 'Password123',
      firstName: 'Bankuser',
      lastName: 'One',
      phoneNumber: '+1-647-555-0198',
      authProvider: 'Okta',
      token: 'mock-token-cust-1002',
    });
  });
});

describe('fixtures: accounts', () => {
  test('contains exactly the four demo accounts in order', () => {
    expect(accounts).toHaveLength(4);
    expect(accounts.map((a) => a.id)).toEqual([
      'acct-11',
      'acct-12',
      'acct-13',
      'acct-14',
    ]);
  });

  test('acct-11 is the Everyday Chequing account', () => {
    const acct = accounts.find((a) => a.id === 'acct-11');
    expect(acct).toMatchObject({
      nickname: 'Everyday Chequing',
      type: 'CHEQUING',
      accountNumberLast4: '3310',
    });
  });

  test('acct-12 is the Rainy Day Savings account', () => {
    const acct = accounts.find((a) => a.id === 'acct-12');
    expect(acct).toMatchObject({
      nickname: 'Rainy Day Savings',
      type: 'SAVINGS',
      accountNumberLast4: '7765',
    });
  });

  test('acct-13 is the Cashback Mastercard account with available credit', () => {
    const acct = accounts.find((a) => a.id === 'acct-13');
    expect(acct).toMatchObject({
      nickname: 'Cashback Mastercard',
      type: 'CREDIT',
      accountNumberLast4: '4490',
    });
    expect(typeof acct.availableCredit).toBe('number');
  });

  test('acct-14 is the TFSA Investment account', () => {
    const acct = accounts.find((a) => a.id === 'acct-14');
    expect(acct).toMatchObject({
      nickname: 'TFSA Investment',
      type: 'INVESTMENT',
      accountNumberLast4: '8821',
    });
  });
});

describe('fixtures: transactions', () => {
  test('contains exactly the five demo transactions, most recent first', () => {
    expect(transactions).toHaveLength(5);
    expect(transactions.map((t) => t.id)).toEqual([
      'txn-105',
      'txn-104',
      'txn-103',
      'txn-102',
      'txn-101',
    ]);
  });

  test('the credit card transaction (txn-105) matches the spec figure exactly', () => {
    const txn = transactions.find((t) => t.id === 'txn-105');
    expect(txn.accountId).toBe('acct-13');
    expect(txn.amount).toBe(-243.1);
    expect(txn.postedDate).toBe('2024-05-20');
  });

  test('every transaction has a date-only postedDate string', () => {
    const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;
    transactions.forEach((t) => {
      expect(t.postedDate).toMatch(dateOnlyPattern);
    });
  });

  test('every transaction references an existing account', () => {
    const accountIds = accounts.map((a) => a.id);
    transactions.forEach((t) => {
      expect(accountIds).toContain(t.accountId);
    });
  });
});

describe('fixtures: single source of truth', () => {
  const filesThatMustNotHardcodeTheCustomerId = [
    'app.js',
    'server.js',
    path.join('src', 'errors.js'),
  ];

  test.each(filesThatMustNotHardcodeTheCustomerId)(
    '%s does not hard-code the literal customer id "cust-1002"',
    (relativePath) => {
      const fullPath = path.join(__dirname, '..', relativePath);
      const contents = fs.readFileSync(fullPath, 'utf8');
      expect(contents).not.toContain('cust-1002');
    }
  );
});
