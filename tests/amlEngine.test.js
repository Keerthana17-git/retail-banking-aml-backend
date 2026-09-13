const { connect, closeDatabase, clearDatabase } = require('./setupTestDb');
const Transaction = require('../src/models/Transaction');
const Account = require('../src/models/Account');
const Customer = require('../src/models/Customer');
const Rule = require('../src/models/Rule');
const amlEngine = require('../src/services/amlEngine');
const mongoose = require('mongoose');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

async function makeAccount() {
  const customer = await Customer.create({
    name: 'Test User',
    email: `test${Date.now()}${Math.random()}@example.com`,
    phone: '9999999999',
    passwordHash: 'hashed',
    homeLocation: 'IN-KA',
  });
  const account = await Account.create({
    customerId: customer._id,
    accountNumber: `ACC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    balance: 5000000,
  });
  return { customer, account };
}

describe('AML Rule Engine', () => {
  describe('HIGH_AMOUNT rule', () => {
    test('flags a transaction over ₹10,00,000', async () => {
      const { account } = await makeAccount();
      const txn = await Transaction.create({ accountId: account._id, type: 'transfer', amount: 1050000, createdAt: new Date() });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).toContain('HIGH_AMOUNT');
    });

    test('does not flag a transaction at or below ₹10,00,000', async () => {
      const { account } = await makeAccount();
      const txn = await Transaction.create({ accountId: account._id, type: 'transfer', amount: 1000000, createdAt: new Date() });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('HIGH_AMOUNT');
    });

    test('respects a custom threshold when the rule is overridden in the DB', async () => {
      await Rule.create({ code: 'HIGH_AMOUNT', description: 'custom', enabled: true, params: { threshold: 500000 } });
      const { account } = await makeAccount();
      const txn = await Transaction.create({ accountId: account._id, type: 'transfer', amount: 600000, createdAt: new Date() });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).toContain('HIGH_AMOUNT');
    });

    test('does not flag when the rule is disabled', async () => {
      await Rule.create({ code: 'HIGH_AMOUNT', description: 'disabled', enabled: false, params: { threshold: 1000000 } });
      const { account } = await makeAccount();
      const txn = await Transaction.create({ accountId: account._id, type: 'transfer', amount: 5000000, createdAt: new Date() });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('HIGH_AMOUNT');
    });
  });

  describe('HIGH_FREQUENCY rule', () => {
    test('flags when more than 5 transactions occur within 10 minutes', async () => {
      const { account } = await makeAccount();
      const now = new Date();

      // 5 prior transactions in the last 10 minutes
      for (let i = 0; i < 5; i++) {
        await Transaction.create({
          accountId: account._id,
          type: 'withdrawal',
          amount: 1000,
          createdAt: new Date(now.getTime() - i * 60 * 1000),
        });
      }
      // 6th transaction (the one being evaluated) pushes count to 6
      const txn = await Transaction.create({ accountId: account._id, type: 'withdrawal', amount: 1000, createdAt: now });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).toContain('HIGH_FREQUENCY');
    });

    test('does not flag 5 or fewer transactions within the window', async () => {
      const { account } = await makeAccount();
      const now = new Date();

      for (let i = 0; i < 4; i++) {
        await Transaction.create({
          accountId: account._id,
          type: 'withdrawal',
          amount: 1000,
          createdAt: new Date(now.getTime() - i * 60 * 1000),
        });
      }
      const txn = await Transaction.create({ accountId: account._id, type: 'withdrawal', amount: 1000, createdAt: now });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('HIGH_FREQUENCY');
    });

    test('does not count transactions from a different account', async () => {
      const { account: accountA } = await makeAccount();
      const { account: accountB } = await makeAccount();
      const now = new Date();

      for (let i = 0; i < 6; i++) {
        await Transaction.create({ accountId: accountB._id, type: 'withdrawal', amount: 1000, createdAt: now });
      }
      const txn = await Transaction.create({ accountId: accountA._id, type: 'withdrawal', amount: 1000, createdAt: now });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('HIGH_FREQUENCY');
    });
  });

  describe('STRUCTURING rule', () => {
    test('flags multiple transactions clustered just below the reporting threshold', async () => {
      const { account } = await makeAccount();
      const now = new Date();
      const amounts = [980000, 975000, 990000, 995000];

      let last;
      for (const amount of amounts) {
        last = await Transaction.create({ accountId: account._id, type: 'deposit', amount, createdAt: now });
      }

      const { triggeredRules } = await amlEngine.evaluateTransaction(last);

      expect(triggeredRules).toContain('STRUCTURING');
    });

    test('does not flag a single near-threshold transaction', async () => {
      const { account } = await makeAccount();
      const txn = await Transaction.create({ accountId: account._id, type: 'deposit', amount: 980000, createdAt: new Date() });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('STRUCTURING');
    });

    test('does not flag amounts well below the margin', async () => {
      const { account } = await makeAccount();
      const now = new Date();
      for (let i = 0; i < 3; i++) {
        await Transaction.create({ accountId: account._id, type: 'deposit', amount: 200000, createdAt: now });
      }
      const txn = await Transaction.create({ accountId: account._id, type: 'deposit', amount: 200000, createdAt: now });

      const { triggeredRules } = await amlEngine.evaluateTransaction(txn);

      expect(triggeredRules).not.toContain('STRUCTURING');
    });
  });

  describe('isWithinMargin helper', () => {
    test.each([
      [980000, 1000000, 5, true],
      [950000, 1000000, 5, true],
      [949999, 1000000, 5, false],
      [1000000, 1000000, 5, false], // at threshold, not below it
      [500000, 1000000, 5, false],
    ])('amount=%i threshold=%i margin=%i%% => %s', (amount, threshold, marginPercent, expected) => {
      expect(amlEngine.isWithinMargin(amount, threshold, marginPercent)).toBe(expected);
    });
  });
});

describe('Risk Score Calculation', () => {
  test('computes component scores and total within 0-100', () => {
    const score = amlEngine.computeRiskScore({
      amount: 1000000,
      recentTxnCount: 5,
      transactionLocation: 'US',
      customerHomeLocation: 'IN-KA',
      customerRiskRating: 'HIGH',
    });

    expect(score.amountRisk).toBe(25);
    expect(score.frequencyRisk).toBe(25);
    expect(score.locationRisk).toBe(20);
    expect(score.customerRisk).toBe(30);
    expect(score.total).toBe(100);
  });

  test('gives zero location risk when transaction matches home location', () => {
    const score = amlEngine.computeRiskScore({
      amount: 100000,
      recentTxnCount: 1,
      transactionLocation: 'IN-KA',
      customerHomeLocation: 'IN-KA',
      customerRiskRating: 'LOW',
    });

    expect(score.locationRisk).toBe(0);
  });

  test('caps total score at 100', () => {
    const score = amlEngine.computeRiskScore({
      amount: 5000000,
      recentTxnCount: 20,
      transactionLocation: 'US',
      customerHomeLocation: 'IN-KA',
      customerRiskRating: 'HIGH',
    });

    expect(score.total).toBeLessThanOrEqual(100);
  });

  test.each([
    [0, 'LOW'],
    [30, 'LOW'],
    [31, 'MEDIUM'],
    [60, 'MEDIUM'],
    [61, 'HIGH'],
    [80, 'HIGH'],
    [81, 'CRITICAL'],
    [100, 'CRITICAL'],
  ])('classifies score %i as %s', (score, expected) => {
    expect(amlEngine.classifySeverity(score)).toBe(expected);
  });
});
