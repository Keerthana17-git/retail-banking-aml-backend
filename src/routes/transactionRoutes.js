const express = require('express');

const {
  createTransaction,
  listTransactions
} = require('../controllers/transactionController');

const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// Create transaction
router.post(
  '/transactions',
  authenticateToken,
  createTransaction
);

// Get transactions for an account
router.get(
  '/transactions/:accountId',
  authenticateToken,
  listTransactions
);

module.exports = router;