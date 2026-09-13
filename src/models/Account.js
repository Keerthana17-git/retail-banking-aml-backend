const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    accountNumber: { type: String, required: true, unique: true },
    balance: { type: Number, required: true, default: 0 },
    isFrozen: { type: Boolean, default: false },
    frozenReason: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Account', accountSchema);
