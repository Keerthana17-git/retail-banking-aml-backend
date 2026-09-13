const customerService = require('../services/customerService');

async function getCustomers(req, res) {
  try {
    const customers = await customerService.getAllCustomers();

    res.status(200).json({
      success: true,
      message: 'customers retrieved successfully',
      errorCode: null,
      data: customers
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

async function getCustomer(req, res) {
  try {
    const customer = await customerService.getCustomerById(
      req.params.id
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'customer not found',
        errorCode: 'NOT_FOUND',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'customer retrieved successfully',
      errorCode: null,
      data: customer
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
  getCustomers,
  getCustomer
};