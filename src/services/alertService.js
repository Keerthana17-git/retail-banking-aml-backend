const Alert = require('../models/Alert');

async function getAllAlerts() {
  return await Alert.find()
    .sort({ createdAt: -1 })
    .populate('transactionId')
    .populate('accountId')
    .lean();
}

async function getAlertsByAccount(accountId) {
  return await Alert.find({ accountId })
    .sort({ createdAt: -1 })
    .populate('transactionId')
    .lean();
}

async function getAlertById(alertId) {
  return await Alert.findById(alertId)
    .populate('transactionId')
    .populate('accountId')
    .lean();
}

async function updateAlertStatus(alertId, status, reviewedBy, reviewNotes) {
  return await Alert.findByIdAndUpdate(
    alertId,
    {
      status,
      reviewedBy: reviewedBy || null,
      reviewNotes: reviewNotes || null
    },
    {
      new: true,
      runValidators: true
    }
  )
    .populate('transactionId')
    .populate('accountId')
    .lean();
}

module.exports = {
  getAllAlerts,
  getAlertsByAccount,
  getAlertById,
  updateAlertStatus
};