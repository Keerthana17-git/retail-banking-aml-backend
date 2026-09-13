const alertService = require('../services/alertService');

async function getAlerts(req, res) {
  try {
    const alerts = await alertService.getAllAlerts();

    return res.status(200).json({
      success: true,
      message: 'Alerts retrieved successfully',
      errorCode: null,
      data: alerts
    });
  } catch (error) {
    console.error('Get alerts error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve alerts',
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

async function getAccountAlerts(req, res) {
  try {
    const alerts = await alertService.getAlertsByAccount(
      req.params.accountId
    );

    return res.status(200).json({
      success: true,
      message: 'Account alerts retrieved successfully',
      errorCode: null,
      data: alerts
    });
  } catch (error) {
    console.error('Get account alerts error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve account alerts',
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

async function getAlert(req, res) {
  try {
    const alert = await alertService.getAlertById(
      req.params.id
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found',
        errorCode: 'NOT_FOUND',
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Alert retrieved successfully',
      errorCode: null,
      data: alert
    });
  } catch (error) {
    console.error('Get alert error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve alert',
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

async function updateAlertStatus(req, res) {
  try {
    const { status, reviewNotes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
        errorCode: 'VALIDATION_ERROR',
        data: null
      });
    }

    const alert = await alertService.updateAlertStatus(
      req.params.id,
      status,
      req.user?.id,
      reviewNotes
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found',
        errorCode: 'NOT_FOUND',
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Alert status updated successfully',
      errorCode: null,
      data: alert
    });
  } catch (error) {
    console.error('Update alert error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update alert',
      errorCode: 'SERVER_ERROR',
      data: null
    });
  }
}

module.exports = {
  getAlerts,
  getAccountAlerts,
  getAlert,
  updateAlertStatus
};