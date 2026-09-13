const accountService = require('../services/accountService');

async function getAccount(req, res) {
  try {
    const account = await accountService.getAccountById(
      req.params.id
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'account not found',
        errorCode: 'NOT_FOUND',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'account retrieved successfully',
      errorCode: null,
      data: account
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

async function getCustomerAccounts(req, res) {
  try {
    const accounts =
      await accountService.getAccountsByCustomer(
        req.params.customerId
      );

    res.status(200).json({
      success: true,
      message: 'accounts retrieved successfully',
      errorCode: null,
      data: accounts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

module.exports = {
  getAccount,
  getCustomerAccounts
};