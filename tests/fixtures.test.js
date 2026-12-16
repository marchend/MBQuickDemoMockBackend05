'use strict';

const fs = require('fs');
const path = require('path');
const { customer, accounts, transactions } = require('../src/data/fixtures');

describe('fixtures: customer', () => {
  test('matches the spec exactly', () => {
    expect(customer).toEqual({
      customerId: 'cust-1002',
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

  test('every account references the demo customer under the wire name customerId', () => {
    accounts.forEach((a) => {
      expect(a.customerId).toBe(customer.customerId);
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
  const repoRoot = path.join(__dirname, '..');

  // Directories with nothing of ours in them, plus the tests directory (which
  // legitimately asserts on the literal id).
  const skippedDirectories = new Set(['node_modules', 'coverage', 'tests']);

  // The fixtures module itself is the one place the literal id may live.
  const fixturesModule = path.join(repoRoot, 'src', 'data', 'fixtures.js');

  /**
   * Recursively collect every `.js` file under `dir` that the single-source-of
   * -truth rule applies to. Walking the tree (rather than listing files by
   * hand) means route files added by later stories are covered the moment they
   * land, with no array to remember to extend.
   */
  function collectJsFiles(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || skippedDirectories.has(entry.name)) {
          return [];
        }
        return collectJsFiles(fullPath);
      }

      if (!entry.isFile() || !entry.name.endsWith('.js')) {
        return [];
      }

      return fullPath === fixturesModule ? [] : [fullPath];
    });
  }

  const scannedFiles = collectJsFiles(repoRoot).map((f) => path.relative(repoRoot, f));

  test('the scan reaches the service source files (it is not vacuously empty)', () => {
    expect(scannedFiles).toEqual(
      expect.arrayContaining(['app.js', 'server.js', path.join('src', 'errors.js')])
    );
  });

  test('no JavaScript file outside the fixtures module hard-codes "cust-1002"', () => {
    const offenders = scannedFiles.filter((relativePath) =>
      fs.readFileSync(path.join(repoRoot, relativePath), 'utf8').includes('cust-1002')
    );

    expect(offenders).toEqual([]);
  });
});
