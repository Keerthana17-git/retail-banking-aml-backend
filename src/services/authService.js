const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const Customer = require('../models/Customer');

const JWT_SECRET =
  process.env.JWT_SECRET || 'retail-banking-aml-secret';

const JWT_EXPIRES_IN = '1d';

async function login(email, password) {
  const customer = await Customer.findOne({
    email: email.toLowerCase().trim()
  });

  if (!customer) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    error.errorCode = 'INVALID_CREDENTIALS';
    throw error;
  }

  const passwordMatch = await bcrypt.compare(
    password,
    customer.passwordHash
  );

  if (!passwordMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    error.errorCode = 'INVALID_CREDENTIALS';
    throw error;
  }

  const token = jwt.sign(
    {
      id: customer._id.toString(),
      email: customer.email,
      role: customer.role
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );

  return {
    token,
    user: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role,
      riskRating: customer.riskRating
    }
  };
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = {
  login,
  verifyToken
};