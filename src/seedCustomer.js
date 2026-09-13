require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Customer = require('./models/Customer');

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aml_backend';

async function createTestCustomer() {
  try {
    await mongoose.connect(MONGO_URI);

    console.log('MongoDB connected');

    const email = 'testcustomer@aml.com';
    const password = 'Test@123';

    const existingCustomer = await Customer.findOne({ email });

    if (existingCustomer) {
      console.log('Test customer already exists');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name: 'Test Customer',
      email,
      phone: '9999999999',
      passwordHash,
      role: 'customer',
      riskRating: 'LOW',
      kycVerified: true,
      homeLocation: 'IN'
    });

    console.log('Test customer created successfully');
    console.log('Customer ID:', customer._id.toString());
    console.log('Email:', email);
    console.log('Password:', password);
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createTestCustomer();