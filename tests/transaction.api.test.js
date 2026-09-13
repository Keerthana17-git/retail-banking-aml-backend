const request = require('supertest');
const { connect, closeDatabase, clearDatabase } = require('./setupTestDb');
const app = require('../src/app');
const Account = require('../src/models/Account');
const Customer = require('../src/models/Customer');
const Alert = require('../src/models/Alert');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

async function makeAccount(overrides = {}) {
  const customer = await Customer.create({
    name: 'API Test User',
    email: `api${Date.now()}${Math.random()}@example.com`,
    phone: '9999999999',
    passwordHash: 'hashed',
    homeLocation: 'IN-KA',
  });
  const account = await Account.create({
    customerId: customer._id,
    accountNumber: `ACC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    balance: 5000000,
    ...overrides,
  });
  return { customer, account };
}

describe('POST /api/transactions', () => {
  test('creates a normal transaction with no alert', async () => {
    const { account } = await makeAccount();

    const res = await request(app)
      .post('/api/transactions')
      .send({ accountId: account._id.toString(), type: 'deposit', amount: 5000, location: 'IN-KA' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.transaction.amount).toBe(5000);
    expect(res.body.data.alert).toBeNull();
  });

  test('creates an alert when the amount exceeds the reporting threshold', async () => {
    const { account } = await makeAccount();

    const res = await request(app)
      .post('/api/transactions')
      .send({ accountId: account._id.toString(), type: 'transfer', amount: 1200000, location: 'IN-KA' });

    expect(res.status).toBe(201);
    expect(res.body.data.alert).not.toBeNull();
    expect(res.body.data.alert.triggeredRules).toContain('HIGH_AMOUNT');
    expect(['HIGH', 'CRITICAL', 'MEDIUM']).toContain(res.body.data.alert.severity);

    const alertsInDb = await Alert.countDocuments({});
    expect(alertsInDb).toBe(1);
  });

  test('rejects a transaction with a non-positive amount', async () => {
    const { account } = await makeAccount();

    const res = await request(app)
      .post('/api/transactions')
      .send({ accountId: account._id.toString(), type: 'deposit', amount: -100 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errorCode).toBe('VALIDATION_ERROR');
  });

  test('rejects a transaction with missing required fields', async () => {
    const res = await request(app).post('/api/transactions').send({ amount: 100 });

    expect(res.status).toBe(400);
    expect(res.body.errorCode).toBe('VALIDATION_ERROR');
  });

  test('returns 404 for a non-existent account', async () => {
    const fakeId = '64b8f0c2e1a2f0a1b2c3d4e5';

    const res = await request(app)
      .post('/api/transactions')
      .send({ accountId: fakeId, type: 'deposit', amount: 1000 });

    expect(res.status).toBe(404);
    expect(res.body.errorCode).toBe('NOT_FOUND');
  });

  test('blocks a transaction on a frozen account', async () => {
    const { account } = await makeAccount({ isFrozen: true });

    const res = await request(app)
      .post('/api/transactions')
      .send({ accountId: account._id.toString(), type: 'withdrawal', amount: 1000 });

    expect(res.status).toBe(403);
    expect(res.body.errorCode).toBe('ACCOUNT_FROZEN');
  });
});

describe('GET /api/transactions/:accountId', () => {
  test('lists transactions for an account with pagination metadata', async () => {
    const { account } = await makeAccount();
    for (let i = 0; i < 3; i++) {
      await request(app)
        .post('/api/transactions')
        .send({ accountId: account._id.toString(), type: 'deposit', amount: 1000 + i });
    }

    const res = await request(app).get(`/api/transactions/${account._id}`).query({ page: 1, limit: 2 });

    expect(res.status).toBe(200);
    expect(res.body.data.transactions).toHaveLength(2);
    expect(res.body.data.total).toBe(3);
    expect(res.body.data.page).toBe(1);
  });

  test('returns an empty list for an account with no transactions', async () => {
    const { account } = await makeAccount();

    const res = await request(app).get(`/api/transactions/${account._id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.transactions).toHaveLength(0);
    expect(res.body.data.total).toBe(0);
  });
});

describe('GET /health', () => {
  test('returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
