const mongoose = require('mongoose');

// Lets admins enable/disable AML rules and tune thresholds without a code change.
const ruleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // 'HIGH_AMOUNT' | 'HIGH_FREQUENCY' | 'STRUCTURING'
    description: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
    // HIGH_AMOUNT: { threshold: 1000000 }
    // HIGH_FREQUENCY: { maxCount: 5, windowMinutes: 10 }
    // STRUCTURING: { threshold: 1000000, marginPercent: 5, windowMinutes: 60, minOccurrences: 2 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rule', ruleSchema);
