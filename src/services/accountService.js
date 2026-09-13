const Account = require('../models/Account');

async function getAccountById(accountId) {
  return await Account.findById(accountId).lean();
}

async function getAccountsByCustomer(customerId) {
  return await Account.find({ customerId }).lean();
}

async function getBalance(accountId) {
  const account = await Account.findById(accountId)
    .select('balance isFrozen accountNumber')
    .lean();

  return account;
}

async function freezeAccount(accountId, reason) {
  return await Account.findByIdAndUpdate(
    accountId,
    {
      isFrozen: true,
      frozenReason: reason || 'Account frozen by administrator'
    },
    { new: true, runValidators: true }
  ).lean();
}

async function unfreezeAccount(accountId) {
  return await Account.findByIdAndUpdate(
    accountId,
    {
      isFrozen: false,
      frozenReason: null
    },
    { new: true }
  ).lean();
}

module.exports = {
  getAccountById,
  getAccountsByCustomer,
  getBalance,
  freezeAccount,
  unfreezeAccount
};