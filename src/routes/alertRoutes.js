const express = require('express');

const {
  getAlerts,
  getAccountAlerts,
  getAlert,
  updateAlertStatus
} = require('../controllers/alertController');

const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/alerts', authenticateToken, getAlerts);

router.get(
  '/alerts/account/:accountId',
  authenticateToken,
  getAccountAlerts
);

router.get(
  '/alerts/:id',
  authenticateToken,
  getAlert
);

router.patch(
  '/alerts/:id/status',
  authenticateToken,
  updateAlertStatus
);

module.exports = router;