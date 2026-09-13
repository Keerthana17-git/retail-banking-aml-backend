const Transaction = require('../models/Transaction');
const Rule = require('../models/Rule');

const DEFAULT_RULES = {
  HIGH_AMOUNT: { threshold: 1000000 },
  HIGH_FREQUENCY: { maxCount: 5, windowMinutes: 10 },
  STRUCTURING: {
    threshold: 1000000,
    marginPercent: 5,
    windowMinutes: 60,
    minOccurrences: 2,
  },
};

/** Loads active rules from DB, using defaults when rules are missing. */
async function loadActiveRules() {
  const dbRules = await Rule.find({}).lean();
  const active = {};

  for (const code of Object.keys(DEFAULT_RULES)) {
    const dbRule = dbRules.find((r) => r.code === code);

    if (dbRule) {
      if (dbRule.enabled) {
        active[code] = {
          ...DEFAULT_RULES[code],
          ...dbRule.params,
        };
      }
    } else {
      active[code] = { ...DEFAULT_RULES[code] };
    }
  }

  return active;
}

function isWithinMargin(amount, threshold, marginPercent) {
  const margin = threshold * (marginPercent / 100);
  return amount >= threshold - margin && amount < threshold;
}

/**
 * Evaluates a transaction against active AML rules.
 * Returns { triggeredRules: string[] }.
 */
async function evaluateTransaction(transaction, { activeRules } = {}) {
  const rules = activeRules || (await loadActiveRules());
  const triggered = [];

  // HIGH_AMOUNT
  if (
    rules.HIGH_AMOUNT &&
    transaction.amount > rules.HIGH_AMOUNT.threshold
  ) {
    triggered.push('HIGH_AMOUNT');
  }

  // HIGH_FREQUENCY
  if (rules.HIGH_FREQUENCY) {
    const { maxCount, windowMinutes } = rules.HIGH_FREQUENCY;

    const windowStart = new Date(
      transaction.createdAt.getTime() - windowMinutes * 60 * 1000
    );

    const countInWindow = await Transaction.countDocuments({
      accountId: transaction.accountId,
      createdAt: {
        $gte: windowStart,
        $lte: transaction.createdAt,
      },
    });

    if (countInWindow > maxCount) {
      triggered.push('HIGH_FREQUENCY');
    }
  }

  // STRUCTURING
  if (rules.STRUCTURING) {
    const {
      threshold,
      marginPercent,
      windowMinutes,
      minOccurrences,
    } = rules.STRUCTURING;

    const windowStart = new Date(
      transaction.createdAt.getTime() - windowMinutes * 60 * 1000
    );

    const recent = await Transaction.find({
      accountId: transaction.accountId,
      createdAt: {
        $gte: windowStart,
        $lte: transaction.createdAt,
      },
    }).lean();

    const nearThresholdCount = recent.filter((t) =>
      isWithinMargin(t.amount, threshold, marginPercent)
    ).length;

    if (nearThresholdCount >= minOccurrences) {
      triggered.push('STRUCTURING');
    }
  }

  return { triggeredRules: triggered };
}

/**
 * Risk Score = Amount Risk + Frequency Risk + Location Risk + Customer Risk
 * Each component is scored 0-25, total is 0-100.
 */
function computeRiskScore({
  amount,
  recentTxnCount,
  transactionLocation,
  customerHomeLocation,
  customerRiskRating,
}) {
  const amountRisk = Math.min(
    25,
    Math.round((amount / 1000000) * 25)
  );

  const frequencyRisk = Math.min(
    25,
    Math.round((recentTxnCount / 5) * 25)
  );

  const locationRisk =
    transactionLocation &&
    customerHomeLocation &&
    transactionLocation !== customerHomeLocation
      ? 20
      : 0;

  const customerRiskMap = {
    LOW: 5,
    MEDIUM: 15,
    HIGH: 30,
  };

  const customerRisk = customerRiskMap[customerRiskRating] ?? 5;

  const total = Math.min(
    100,
    amountRisk + frequencyRisk + locationRisk + customerRisk
  );

  return {
    amountRisk,
    frequencyRisk,
    locationRisk,
    customerRisk,
    total,
  };
}

function classifySeverity(totalScore) {
  if (totalScore <= 30) return 'LOW';
  if (totalScore <= 60) return 'MEDIUM';
  if (totalScore <= 80) return 'HIGH';
  return 'CRITICAL';
}

module.exports = {
  DEFAULT_RULES,
  loadActiveRules,
  isWithinMargin,
  evaluateTransaction,
  computeRiskScore,
  classifySeverity,
};