const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Customer = require('../models/Customer');
const Alert = require('../models/Alert');

const transactionService = require('../services/transactionService');
const amlEngine = require('../services/amlEngine');

async function createTransaction(req, res) {
  try {
    const {
      accountId,
      type,
      amount,
      location,
      counterpartyAccountId
    } = req.body;

    // Basic validation
    if (!accountId || !type || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'accountId, type and amount are required',
        errorCode: 'VALIDATION_ERROR',
        data: null
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'amount must be positive',
        errorCode: 'VALIDATION_ERROR',
        data: null
      });
    }

    // Create transaction using service layer
    const transaction = await transactionService.createTransaction({
      accountId,
      type,
      amount,
      location,
      counterpartyAccountId
    });

    /*
     * AML LOGIC
     * This section belongs to the AML flow.
     * We are only calling the existing AML engine.
     */
    const { triggeredRules } =
      await amlEngine.evaluateTransaction(transaction);

    let alert = null;

    if (triggeredRules.length > 0) {
      const account = await Account.findById(accountId).lean();

      const customer = await Customer.findById(
        account.customerId
      ).lean();

      const recentTxnCount =
        await Transaction.countDocuments({
          accountId,
          createdAt: {
            $gte: new Date(
              transaction.createdAt.getTime() -
                10 * 60 * 1000
            )
          }
        });

      const riskScore = amlEngine.computeRiskScore({
        amount: transaction.amount,
        recentTxnCount,
        transactionLocation: transaction.location,
        customerHomeLocation: customer?.homeLocation,
        customerRiskRating: customer?.riskRating
      });

      const severity =
        amlEngine.classifySeverity(riskScore.total);

      alert = await Alert.create({
        transactionId: transaction._id,
        accountId,
        triggeredRules,
        riskScore,
        severity
      });
    }

    return res.status(201).json({
      success: true,
      message: 'transaction created',
      errorCode: null,
      data: {
        transaction,
        alert
      }
    });

  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode || 'SERVER_ERROR',
      data: null
    });
  }
}


async function listTransactions(req, res) {
  try {
    const { accountId } = req.params;

    const page =
      parseInt(req.query.page, 10) || 1;

    const limit =
      parseInt(req.query.limit, 10) || 20;

    // Get transactions using service layer
    const result =
      await transactionService.getTransactionsByAccount(
        accountId,
        page,
        limit
      );

    return res.status(200).json({
      success: true,
      message: 'transactions retrieved successfully',
      errorCode: null,
      data: result
    });

  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode || 'SERVER_ERROR',
      data: null
    });
  }
}


module.exports = {
  createTransaction,
  listTransactions
};