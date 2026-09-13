const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    type: { type: String, enum: ['deposit', 'withdrawal', 'transfer', 'payment'], required: true },
    amount: { type: Number, required: true, min: 0 },
    location: { type: String, default: 'IN' },
    counterpartyAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null },
    status: { type: String, enum: ['completed', 'pending', 'blocked'], default: 'completed' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

transactionSchema.index({ accountId: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
