const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', required: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    triggeredRules: [{ type: String }], // e.g. ['HIGH_AMOUNT', 'HIGH_FREQUENCY', 'STRUCTURING']
    riskScore: {
      amountRisk: { type: Number, default: 0 },
      frequencyRisk: { type: Number, default: 0 },
      locationRisk: { type: Number, default: 0 },
      customerRisk: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], required: true },
    status: { type: String, enum: ['open', 'under_review', 'closed'], default: 'open' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    reviewNotes: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
