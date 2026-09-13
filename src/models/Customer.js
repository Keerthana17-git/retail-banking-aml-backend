const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'employee', 'admin'], default: 'customer' },
    riskRating: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
    kycVerified: { type: Boolean, default: false },
    homeLocation: { type: String, default: 'IN' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
