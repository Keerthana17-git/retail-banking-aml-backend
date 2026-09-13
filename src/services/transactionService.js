const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

async function createTransaction(transactionData) {
  const {
    accountId,
    type,
    amount,
    location,
    counterpartyAccountId
  } = transactionData;

  // Validate required fields first
  if (!accountId || !type || amount === undefined) {
    const error = new Error(
      'accountId, type and amount are required'
    );

    error.statusCode = 400;
    error.errorCode = 'VALIDATION_ERROR';

    throw error;
  }

  if (amount <= 0) {
    const error = new Error(
      'amount must be positive'
    );

    error.statusCode = 400;
    error.errorCode = 'VALIDATION_ERROR';

    throw error;
  }

  // Check account
  const account = await Account.findById(accountId);

  if (!account) {
    const error = new Error(
      'account not found'
    );

    error.statusCode = 404;
    error.errorCode = 'NOT_FOUND';

    throw error;
  }

  // Check frozen account
  if (account.isFrozen) {
    const error = new Error(
      'account is frozen'
    );

    error.statusCode = 403;
    error.errorCode = 'ACCOUNT_FROZEN';

    throw error;
  }

  // Create transaction
  const transaction =
    await Transaction.create({
      accountId,
      type,
      amount,
      location: location || 'IN',
      counterpartyAccountId:
        counterpartyAccountId || null
    });

  return transaction;
}


async function getTransactionsByAccount(
  accountId,
  page = 1,
  limit = 20
) {
  const skip = (page - 1) * limit;

  const transactions =
    await Transaction.find({
      accountId
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

  const total =
    await Transaction.countDocuments({
      accountId
    });

  return {
    transactions,
    page,
    limit,
    total
  };
}


async function getTransactionById(
  transactionId
) {
  return await Transaction.findById(
    transactionId
  ).lean();
}


module.exports = {
  createTransaction,
  getTransactionsByAccount,
  getTransactionById
};