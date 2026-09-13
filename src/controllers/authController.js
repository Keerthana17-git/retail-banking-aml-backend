const authService = require('../services/authService');

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        errorCode: 'VALIDATION_ERROR',
        data: null
      });
    }

    const result = await authService.login(email, password);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      errorCode: null,
      data: result
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
      errorCode: error.errorCode || 'SERVER_ERROR',
      data: null
    });
  }
}

module.exports = {
  login
};