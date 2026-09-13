const Customer = require('../models/Customer');

async function getAllCustomers() {
  return await Customer.find().select('-passwordHash').lean();
}

async function getCustomerById(customerId) {
  return await Customer.findById(customerId)
    .select('-passwordHash')
    .lean();
}

async function createCustomer(customerData) {
  const customer = await Customer.create(customerData);

  const result = customer.toObject();
  delete result.passwordHash;

  return result;
}

async function updateCustomer(customerId, updateData) {
  delete updateData.passwordHash;

  const customer = await Customer.findByIdAndUpdate(
    customerId,
    updateData,
    { new: true, runValidators: true }
  ).select('-passwordHash');

  return customer;
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer
};