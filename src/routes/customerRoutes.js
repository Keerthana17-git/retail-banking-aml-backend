const express = require('express');

const {
  getCustomers,
  getCustomer
} = require('../controllers/customerController');

const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get all customers
router.get(
  '/customers',
  authenticateToken,
  getCustomers
);

// Get customer by ID
router.get(
  '/customers/:id',
  authenticateToken,
  getCustomer
);

module.exports = router;