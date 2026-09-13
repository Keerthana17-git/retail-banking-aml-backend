const express = require('express');

const {
  getAccount,
  getCustomerAccounts
} = require('../controllers/accountController');

const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get account by ID
router.get(
  '/accounts/:id',
  authenticateToken,
  getAccount
);

// Get all accounts belonging to a customer
router.get(
  '/accounts/customer/:customerId',
  authenticateToken,
  getCustomerAccounts
);

module.exports = router;