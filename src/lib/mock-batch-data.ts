import { TransactionRecord, FailureCategory, InterventionChannel } from './types';

export const INITIAL_300_TRANSACTIONS: TransactionRecord[] = generateDeterministic300Batch();

function generateDeterministic300Batch(): TransactionRecord[] {
  const records: TransactionRecord[] = [];

  const indianNames = [
    "Aarav Sharma", "Priya Sundaram", "Rohan Verma", "Ananya Deshmukh", "Vikram Malhotra",
    "Meera Kapoor", "Siddharth Nair", "Karan Johar", "Neha Gupta", "Rajesh Iyer",
    "Apex Logistics Pvt Ltd", "Zeta Health Tech", "Quantum Media Works", "Kalyan Infra Projects",
    "Aditi Rao", "Varun Mehta", "Kavita Nair", "Tanmay Bhatia", "Simran Kaur",
    "Manish Trivedi", "Pooja Hegde", "Gautam Gambhir", "Ishita Sen", "Harsh Vardhan",
    "Divya Agarwal", "Naveen Reddy", "Sneha Roy", "Akash Deep", "Bhavna Joshi",
    "Deepak Chawla", "Alok Pandey", "Ritu Singhal", "Kartik Aryan", "Swati Bose",
    "Arjun Kapoor", "Meenakshi Sundaram", "Pranav Anand", "Shalini Dixit", "Vikas Khanna",
    "Sunita Menon", "Rohit Shetty", "Ankita Lokhande", "Abhishek Das", "Kiran Mazumdar"
  ];

  const cities = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Chandigarh", "Kochi", "Indore", "Surat", "Lucknow", "Coimbatore"];

  // ==========================================
  // 🌟 FIX #2: PRIME FEATURED CASE 1 — TXN-0042 (PERFECT END-TO-END STORY)
  // ==========================================
  records.push({
    id: "TXN-0042",
    razorpayPaymentId: "pay_0042Meera",
    amount: 4999,
    currency: "INR",
    rail: "UPI_INTENT",
    customer: {
      id: "cust_0042",
      name: "Meera Kapoor",
      phone: "+91 98112 33491",
      email: "meera.kapoor@example.in",
      city: "Mumbai",
      preferredLanguage: "Hinglish",
      customerType: "D2C_CONSUMER",
      historicalSuccessRate: 0.98,
      successfulPaymentsCount: 8,
      averagePaymentDays: 1.2,
      lastSuccessfulPaymentDaysAgo: 6,
      previousRetrySuccessRate: "3/4",
      salaryDateEstimate: 1,
      preferredPaymentMethod: "UPI",
    },
    originalFailureCode: "INSUFFICIENT_FUNDS",
    originalFailureDescription: "Debit failed due to transient month-end balance dip",
    failureCategory: "INSUFFICIENT_FUNDS",
    failedAt: "2026-08-25T14:01:02Z",
    retryAttempts: 1,
    maxAllowedAttempts: 3,
    status: "RECOVERED_SUCCESS",
    recoveredAmount: 4999,
    recoveredAt: "2026-08-25T14:03:41Z",
    recommendedChannel: "SMART_RETRY_SEQUENCER",
    aiDiagnosisNotes: "Customer has 8 successful historical payments. High probability of recovery via UPI retry / WhatsApp link.",
    recoveryProbability: 74, // FIX #4: Recovery Probability
    decisionConfidence: 91,  // FIX #4: AI Decision Confidence
    riskScore: 26,
    recoveryChance: 74,
    expectedRecoveryAmount: 4999,
    ruleMatched: "Rule R-01",
    ruleDescription: "Transient liquidity dip (< ₹5,000) on first attempt",
    requiresHumanApproval: false,
    approvalStatus: "APPROVED",
    evidenceUsed: [
      "8 successful historical payments",
      "Preferred method: UPI",
      "Last successful payment: 6 days ago",
      "Average payment completion: 1.2 days",
      "Previous retry success: 3/4"
    ],
    aiConclusion: "High probability of recovery (74%) via UPI retry / WhatsApp 1-click pay.",
    policyEvaluation: {
      status: "APPROVED",
      ruleId: "POL_AUTO_01",
      policyVersion: "v2.4",
      evaluatedAt: "14:01:04",
      riskTier: "LOW",
      originalAiAction: "SMART_RETRY_SEQUENCER",
      effectiveAction: "SMART_RETRY_SEQUENCER",
      reason: "Amount ₹4,999 is within autonomous execution limit (< ₹10,000).",
      nextAction: "Execute 1-Click WhatsApp payment link dispatch immediately.",
      ruleChecks: [
        {
          ruleName: "Amount Limit",
          passed: true,
          actualValue: "₹4,999",
          thresholdLimit: "≤ ₹10,000",
          description: "Amount within autonomous execution limit."
        },
        {
          ruleName: "Risk Acceptable",
          passed: true,
          actualValue: "Risk 26/100",
          thresholdLimit: "Risk < 80",
          description: "Risk score acceptable."
        },
        {
          ruleName: "Attempt Limit",
          passed: true,
          actualValue: "1 of 3 touches",
          thresholdLimit: "< 3 touches",
          description: "Attempt within dunning bounds."
        }
      ]
    },
    channelScores: {
      whatsapp: 82,
      sms: 68,
      email: 42,
      voice: 25,
      selectedReason: "UPI retry & WhatsApp have highest historical response rate for this customer."
    },
    auditTrail: [
      {
        id: "log_0042_1",
        timestamp: "14:01:02",
        actor: "REVENUE_DETECTOR",
        action: "Event received",
        reasoning: "Payment failure detected: ₹4,999 on UPI rail (INSUFFICIENT_FUNDS)",
      },
      {
        id: "log_0042_2",
        timestamp: "14:01:03",
        actor: "AI_DIAGNOSER",
        action: "Failure classified",
        reasoning: "Classified as INSUFFICIENT_FUNDS. Evidence: 8 historical UPI payments, last paid 6 days ago.",
      },
      {
        id: "log_0042_3",
        timestamp: "14:01:04",
        actor: "RECOVERY_STRATEGIST",
        action: "AI decision",
        reasoning: "Recommended action: UPI retry. Recovery probability: 74%, Decision confidence: 91%.",
      },
      {
        id: "log_0042_4",
        timestamp: "14:01:04",
        actor: "POLICY_ENGINE",
        action: "Policy check: ✅ ALLOWED",
        reasoning: "Policy check: ✅ ALLOWED. Amount ₹4,999 < ₹5,000 threshold.",
        isGatedByRule: false,
      },
      {
        id: "log_0042_5",
        timestamp: "14:01:05",
        actor: "ACTION_EXECUTOR",
        action: "WhatsApp sent",
        reasoning: "Dispatched 1-Click Razorpay UPI link to +91 98112 33491.",
      },
      {
        id: "log_0042_6",
        timestamp: "14:03:40",
        actor: "RAZORPAY_TEST_API",
        action: "Customer clicks payment",
        reasoning: "Customer opened link and authenticated with UPI PIN.",
      },
      {
        id: "log_0042_7",
        timestamp: "14:03:41",
        actor: "ACTION_EXECUTOR",
        action: "₹4,999 recovered",
        reasoning: "Payment captured successfully. Settlement committed to merchant ledger.",
      }
    ]
  });

  // ==========================================
  // 🛑 SCENARIO B — BLOCKED: TXN_RISK_001 (8.4 & 8.6 REAL BLOCKED SCENARIO DEMO)
  // ==========================================
  records.push({
    id: "TXN_RISK_001",
    razorpayInvoiceId: "inv_risk_001Enterprise",
    amount: 75000,
    currency: "INR",
    rail: "UPI_INTENT",
    customer: {
      id: "cust_risk_001",
      name: "Apex Logistics Pvt Ltd",
      phone: "+91 98200 88712",
      email: "finance@apexlogistics.in",
      city: "Bengaluru",
      preferredLanguage: "English",
      customerType: "B2B_ENTERPRISE",
      historicalSuccessRate: 0.90,
      successfulPaymentsCount: 12,
      averagePaymentDays: 4.5,
      lastSuccessfulPaymentDaysAgo: 32,
      previousRetrySuccessRate: "4/5",
      salaryDateEstimate: 1,
      preferredPaymentMethod: "UPI",
    },
    originalFailureCode: "INSUFFICIENT_FUNDS",
    originalFailureDescription: "High-value transaction failed due to transient account balance ceiling",
    failureCategory: "INSUFFICIENT_FUNDS",
    failedAt: "2026-08-25T14:32:01Z",
    retryAttempts: 1,
    maxAllowedAttempts: 3,
    status: "WAITING_FOR_APPROVAL",
    recommendedChannel: "UPI_DEEP_LINK_SMS",
    aiDiagnosisNotes: "AI recommends UPI Recovery (Prob: 78%, Conf: 91%), but Amount ₹75,000 exceeds ₹10,000 autonomous execution limit. Blocked for supervisor review.",
    recoveryProbability: 78,
    decisionConfidence: 91,
    riskScore: 45,
    recoveryChance: 78,
    expectedRecoveryAmount: 58500,
    ruleMatched: "Rule R-02",
    ruleDescription: "High-value transaction (> ₹10,000 limit) requiring supervisor approval",
    requiresHumanApproval: true,
    approvalStatus: "PENDING",
    evidenceUsed: [
      "12 successful historical payments",
      "Preferred method: UPI",
      "Last transaction cleared: 32 days ago",
      "Average payment completion: 4.5 days",
      "Amount: ₹75,000 (Exceeds ₹10,000 policy limit)"
    ],
    aiConclusion: "High probability of recovery (78%) via UPI Recovery, but autonomous action is blocked by merchant policy.",
    policyEvaluation: {
      status: "BLOCKED",
      ruleId: "AMOUNT_LIMIT_EXCEEDED",
      policyVersion: "v2.4",
      evaluatedAt: "14:32:02",
      riskTier: "HIGH",
      originalAiAction: "UPI_DEEP_LINK_SMS",
      effectiveAction: "HUMAN_APPROVAL_QUEUE",
      reason: "Transaction amount (₹75,000) exceeds autonomous recovery limit (₹10,000).",
      nextAction: "Human supervisor review & approval required before dispatch.",
      ruleChecks: [
        {
          ruleName: "Amount Limit",
          passed: false,
          actualValue: "₹75,000",
          thresholdLimit: "≤ ₹10,000",
          description: "Amount ₹75,000 exceeds autonomous limit of ₹10,000."
        },
        {
          ruleName: "Risk Acceptable",
          passed: true,
          actualValue: "Risk 45/100",
          thresholdLimit: "Risk < 80",
          description: "Risk score within acceptable baseline."
        },
        {
          ruleName: "Attempt Limit",
          passed: true,
          actualValue: "1 of 3 touches",
          thresholdLimit: "< 3 touches",
          description: "Attempt count is within allowable bounds."
        },
        {
          ruleName: "Dispute Status",
          passed: true,
          actualValue: "NO DISPUTE",
          thresholdLimit: "Clear of disputes",
          description: "No active chargeback dispute."
        },
        {
          ruleName: "Min Probability",
          passed: true,
          actualValue: "78%",
          thresholdLimit: "≥ 65%",
          description: "Predicted recovery chance meets threshold."
        }
      ]
    },
    stopReason: "Amount exceeds autonomous recovery limit (₹75,000 > ₹10,000)",
    stopPolicyCode: "AMOUNT_LIMIT_EXCEEDED",
    channelScores: {
      whatsapp: 72,
      sms: 88,
      email: 60,
      voice: 45,
      selectedReason: "AI recommends UPI Recovery based on 78% recovery probability."
    },
    auditTrail: [
      {
        id: "log_risk_1",
        timestamp: "14:32:01",
        actor: "REVENUE_DETECTOR",
        action: "Payment failure detected",
        reasoning: "Captured payment.failed event for ₹75,000 on UPI rail (INSUFFICIENT_FUNDS)",
      },
      {
        id: "log_risk_2",
        timestamp: "14:32:02",
        actor: "AI_DIAGNOSER",
        action: "AI analyzed transaction",
        reasoning: "Classified as INSUFFICIENT_FUNDS. Evidence: 12 successful historical payments.",
      },
      {
        id: "log_risk_3",
        timestamp: "14:32:02",
        actor: "RECOVERY_STRATEGIST",
        action: "AI recommended UPI recovery",
        reasoning: "Recommended action: UPI Recovery. Recovery Probability: 78%, AI Confidence: 91%.",
      },
      {
        id: "log_risk_4",
        timestamp: "14:32:02",
        actor: "POLICY_ENGINE",
        action: "Policy evaluation started",
        reasoning: "Evaluating against 6 deterministic merchant policy rules.",
      },
      {
        id: "log_risk_5",
        timestamp: "14:32:02",
        actor: "POLICY_ENGINE",
        action: "Amount limit FAILED",
        reasoning: "Rule violation: Amount ₹75,000 > ₹10,000 maximum autonomous policy threshold.",
        isGatedByRule: true,
      },
      {
        id: "log_risk_6",
        timestamp: "14:32:02",
        actor: "POLICY_ENGINE",
        action: "AUTONOMOUS ACTION BLOCKED",
        reasoning: "🛑 Action execution strictly prevented. AI cannot freely execute high-value touches.",
        isGatedByRule: true,
      },
      {
        id: "log_risk_7",
        timestamp: "14:32:02",
        actor: "COMPLIANCE_GUARDRAIL",
        action: "Human approval required",
        reasoning: "Gated to Supervisor queue. Status: Awaiting approval.",
        isGatedByRule: true,
      }
    ]
  });

  // ==========================================
  // CASE 3: TXN-1249 (Featured Insufficient Funds Gated Case)
  // ==========================================
  records.push({
    id: "TXN-1249",
    razorpaySubscriptionId: "sub_1249kLp",
    amount: 5299,
    currency: "INR",
    rail: "UPI_AUTOPAY",
    customer: {
      id: "cust_1249",
      name: "Aarav Sharma",
      phone: "+91 98201 44521",
      email: "aarav.sharma@example.in",
      city: "Bengaluru",
      preferredLanguage: "Hinglish",
      customerType: "SAAS_SUBSCRIBER",
      historicalSuccessRate: 0.96,
      successfulPaymentsCount: 5,
      averagePaymentDays: 2.4,
      lastSuccessfulPaymentDaysAgo: 28,
      previousRetrySuccessRate: "2/2",
      salaryDateEstimate: 1,
      preferredPaymentMethod: "UPI",
    },
    originalFailureCode: "INSUFFICIENT_FUNDS",
    originalFailureDescription: "Debit failed due to month-end balance dip in customer UPI linked account",
    failureCategory: "INSUFFICIENT_FUNDS",
    failedAt: "2026-08-25T08:30:00Z",
    retryAttempts: 1,
    maxAllowedAttempts: 3,
    status: "WAITING_FOR_APPROVAL",
    recommendedChannel: "SMART_RETRY_SEQUENCER",
    aiDiagnosisNotes: "Customer has 5 successful lifetime payments. Preferred UPI. Month-end liquidity dip. Sequenced retry at salary window.",
    recoveryProbability: 82, // FIX #4
    decisionConfidence: 96,  // FIX #4
    riskScore: 86,
    recoveryChance: 82,
    expectedRecoveryAmount: 4350,
    ruleMatched: "Rule R-02",
    ruleDescription: "High-value Insufficient funds (≥ ₹5,000) on attempt 1",
    requiresHumanApproval: true,
    approvalStatus: "PENDING",
    evidenceUsed: [
      "5 successful historical payments",
      "Preferred method: UPI",
      "Last successful payment: 28 days ago",
      "Average payment completion: 2.4 days",
      "Previous retry success: 2/2"
    ],
    aiConclusion: "High recovery probability (82%) via Smart Retry at salary clearing window.",
    policyEvaluation: {
      status: "GATED",
      ruleId: "POL_HIGH_VALUE_GATE",
      policyVersion: "v2.4",
      evaluatedAt: "08:30:04",
      riskTier: "MEDIUM",
      originalAiAction: "SMART_RETRY_SEQUENCER",
      effectiveAction: "SMART_RETRY_SEQUENCER",
      reason: "Amount ₹5,299 exceeds supervisor review threshold.",
      nextAction: "Human supervisor approval required.",
      ruleChecks: [
        {
          ruleName: "Amount Limit",
          passed: true,
          actualValue: "₹5,299",
          thresholdLimit: "≤ ₹10,000",
          description: "Within autonomous ceiling."
        },
        {
          ruleName: "Risk Condition",
          passed: false,
          actualValue: "Risk 86/100 (HIGH)",
          thresholdLimit: "Risk < 80",
          description: "High risk requires supervisor review."
        }
      ]
    },
    channelScores: {
      whatsapp: 82,
      sms: 63,
      email: 48,
      voice: 37,
      selectedReason: "AI selected Smart Retry based on customer salary clearing window."
    },
    auditTrail: [
      {
        id: "log_1249_1",
        timestamp: "08:30:00",
        actor: "REVENUE_DETECTOR",
        action: "Event received",
        reasoning: "Captured webhook subscription.halted for ₹5,299 from Razorpay Test Mode",
      },
      {
        id: "log_1249_2",
        timestamp: "08:30:02",
        actor: "AI_DIAGNOSER",
        action: "Failure classified",
        reasoning: "Classified as INSUFFICIENT_FUNDS (Recovery Prob: 82%, Decision Conf: 96%).",
      },
      {
        id: "log_1249_3",
        timestamp: "08:30:02",
        actor: "RECOVERY_STRATEGIST",
        action: "AI decision: Smart Retry",
        reasoning: "Sequenced retry aligned with salary clearing window (08:30 AM).",
      },
      {
        id: "log_1249_4",
        timestamp: "08:30:04",
        actor: "POLICY_ENGINE",
        action: "Policy check: ⚠ HUMAN APPROVAL REQUIRED",
        reasoning: "Rule R-02 matched: Amount ₹5,299 > ₹5,000 threshold. Halting for review.",
        isGatedByRule: true,
      }
    ]
  });

  // ==========================================
  // CASE 4: TX_84721 (Featured Velocity Fraud Stop)
  // ==========================================
  records.push({
    id: "TX_84721",
    razorpayPaymentId: "pay_84721Stop",
    amount: 18500,
    currency: "INR",
    rail: "CARD_RECURRING",
    customer: {
      id: "cust_84721",
      name: "Suresh Patil",
      phone: "+91 97660 33412",
      email: "suresh.patil@rediffmail.com",
      city: "Nagpur",
      preferredLanguage: "Hinglish",
      customerType: "SAAS_SUBSCRIBER",
      historicalSuccessRate: 0.20,
      successfulPaymentsCount: 1,
      averagePaymentDays: 8.5,
      lastSuccessfulPaymentDaysAgo: 85,
      previousRetrySuccessRate: "0/3",
      salaryDateEstimate: 1,
      preferredPaymentMethod: "Credit Card",
    },
    originalFailureCode: "MAX_RETRIES_EXCEEDED",
    originalFailureDescription: "Maximum recovery attempts reached across 7-day dunning cycle",
    failureCategory: "FRAUD_OR_SUSPICIOUS_RISK",
    failedAt: "2026-08-25T12:15:00Z",
    retryAttempts: 3,
    maxAllowedAttempts: 3,
    status: "GRACEFULLY_STOPPED",
    recommendedChannel: "TERMINAL_STOP_GUARDRAIL",
    aiDiagnosisNotes: "Maximum recovery attempts reached (3 / 3). Enforcing anti-spam and customer protection dunning ceiling.",
    recoveryProbability: 12, // FIX #4
    decisionConfidence: 98,  // FIX #4
    riskScore: 94,
    recoveryChance: 12,
    expectedRecoveryAmount: 0,
    ruleMatched: "Rule R-08",
    ruleDescription: "Maximum 3 dunning touches reached within 7 days",
    requiresHumanApproval: true,
    approvalStatus: "REJECTED",
    evidenceUsed: [
      "1 successful historical payment out of 5",
      "Preferred method: Credit Card",
      "Last successful payment: 85 days ago",
      "Attempts exhausted: 3 of 3 touches",
      "High risk score: 94/100"
    ],
    aiConclusion: "Unrecoverable via automated digital touches. Gated to prevent dispute penalties.",
    policyEvaluation: {
      status: "BLOCKED",
      ruleId: "MAX_RETRY_03",
      policyVersion: "v2.4",
      evaluatedAt: "12:15:01",
      riskTier: "HIGH",
      originalAiAction: "TERMINAL_STOP_GUARDRAIL",
      effectiveAction: "TERMINAL_STOP_GUARDRAIL",
      reason: "Maximum 3 dunning attempts exhausted.",
      nextAction: "Escalate to senior merchant dispute desk.",
      ruleChecks: [
        {
          ruleName: "Attempt Ceiling",
          passed: false,
          actualValue: "3 of 3 touches",
          thresholdLimit: "< 3 touches",
          description: "Maximum dunning ceiling exhausted."
        }
      ]
    },
    stopReason: "Maximum recovery attempts reached (3 / 3)",
    stopPolicyCode: "MAX_RETRY_03",
    channelScores: {
      whatsapp: 14,
      sms: 10,
      email: 8,
      voice: 5,
      selectedReason: "All digital channels exhausted. Automation blocked."
    },
    auditTrail: [
      {
        id: "log_847_1",
        timestamp: "12:15:00",
        actor: "REVENUE_DETECTOR",
        action: "Event received",
        reasoning: "Recurring card debit failed on attempt 3 / 3 (MAX_RETRIES_EXCEEDED).",
      },
      {
        id: "log_847_2",
        timestamp: "12:15:01",
        actor: "AI_DIAGNOSER",
        action: "Failure classified",
        reasoning: "Classified as FRAUD_OR_SUSPICIOUS_RISK. Low historical success rate.",
      },
      {
        id: "log_847_3",
        timestamp: "12:15:01",
        actor: "POLICY_ENGINE",
        action: "Policy check: 🛑 AUTOMATION BLOCKED",
        reasoning: "Rule R-08 enforced (MAX_RETRY_03). Gated from further customer touches.",
        isGatedByRule: true,
      },
      {
        id: "log_847_4",
        timestamp: "12:15:02",
        actor: "COMPLIANCE_GUARDRAIL",
        action: "Next action: Handed to Senior Risk Desk",
        reasoning: "Merchant shielded from dispute chargebacks.",
      }
    ]
  });

  // Standard Rules Catalog for generating the remaining 296 records
  const rulesCatalog = [
    {
      ruleId: "Rule R-01",
      code: "INSUFFICIENT_FUNDS",
      desc: "Insufficient funds (< ₹2,000) on first attempt",
      cat: "INSUFFICIENT_FUNDS" as FailureCategory,
      chan: "SMART_RETRY_SEQUENCER" as InterventionChannel,
      rail: "UPI_AUTOPAY" as const,
      baseAmount: 1499,
      actionName: "Smart Retry (Salary Window)",
      recoveryProb: 78,
      decisionConf: 92,
      status: "RETRYING_IN_WINDOW" as const,
      requiresApproval: false,
    },
    {
      ruleId: "Rule R-03",
      code: "GATEWAY_TIMEOUT_504",
      desc: "NPCI UPI switch latency degradation (< ₹5,000)",
      cat: "BANK_TECHNICAL_ERROR" as FailureCategory,
      chan: "UPI_DEEP_LINK_SMS" as InterventionChannel,
      rail: "UPI_INTENT" as const,
      baseAmount: 2999,
      actionName: "Instant 1-Click UPI Deep-Link",
      recoveryProb: 88,
      decisionConf: 94,
      status: "RETRYING_IN_WINDOW" as const,
      requiresApproval: false,
    },
    {
      ruleId: "Rule R-04",
      code: "MANDATE_INVALID_TOKEN",
      desc: "Card token/e-Mandate expired (< ₹3,000, 2nd attempt)",
      cat: "MANDATE_EXPIRED_OR_REVOKED" as FailureCategory,
      chan: "HINGLISH_WHATSAPP_AGENT" as InterventionChannel,
      rail: "CARD_RECURRING" as const,
      baseAmount: 2499,
      actionName: "Hinglish WhatsApp Token Re-Auth",
      recoveryProb: 82,
      decisionConf: 90,
      status: "AWAITING_CUSTOMER" as const,
      requiresApproval: false,
    },
    {
      ruleId: "Rule R-05",
      code: "CHECKOUT_DROP_OTP",
      desc: "User dropped off at OTP verification screen",
      cat: "CHECKOUT_ABANDONED" as FailureCategory,
      chan: "HINGLISH_WHATSAPP_AGENT" as InterventionChannel,
      rail: "UPI_INTENT" as const,
      baseAmount: 3499,
      actionName: "Conversational Cart Assist Link",
      recoveryProb: 79,
      decisionConf: 89,
      status: "AWAITING_CUSTOMER" as const,
      requiresApproval: false,
    },
    {
      ruleId: "Rule R-06",
      code: "B2B_INVOICE_NET30_DUE",
      desc: "Net-30 Enterprise invoice overdue in AP queue (> ₹50,000)",
      cat: "B2B_OVERDUE_RECEIVABLE" as FailureCategory,
      chan: "B2B_PTP_ESCALATOR" as InterventionChannel,
      rail: "B2B_INVOICE" as const,
      baseAmount: 185000,
      actionName: "Promise-to-Pay (PTP) & Voice Escalation",
      recoveryProb: 76,
      decisionConf: 93,
      status: "PTP_PROMISED" as const,
      requiresApproval: true,
    },
  ];

  // Specific hard stop indices for remaining cases (strictly 4 more to total 6 fraud stops)
  const hardStopIndices = new Set([55, 110, 180, 250]);

  for (let i = 5; i <= 300; i++) {
    const nameIndex = (i - 1) % indianNames.length;
    const name = indianNames[nameIndex];
    const cityIndex = (i * 3) % cities.length;
    const city = cities[cityIndex];

    const isHardStop = hardStopIndices.has(i);
    const rule = isHardStop ? {
      ruleId: "Rule R-07",
      code: "FRAUD_VELOCITY_BLOCK",
      desc: "Velocity fraud filter: 8 rapid card attempts detected",
      cat: "FRAUD_OR_SUSPICIOUS_RISK" as FailureCategory,
      chan: "TERMINAL_STOP_GUARDRAIL" as InterventionChannel,
      rail: "CARD_RECURRING" as const,
      baseAmount: 49999,
      actionName: "🛑 STOP (Fraud Dispute Shield)",
      recoveryProb: 0,
      decisionConf: 99,
      status: "GRACEFULLY_STOPPED" as const,
      requiresApproval: false,
    } : rulesCatalog[(i - 1) % rulesCatalog.length];

    const isB2b = rule.cat === 'B2B_OVERDUE_RECEIVABLE';
    const amount = isB2b 
      ? 50000 + ((i * 17500) % 350000)
      : isHardStop
      ? 49999
      : rule.baseAmount + ((i * 120) % 1500);

    const requiresApproval = amount >= 5000 && (isB2b || i % 6 === 0);
    const recoveryProbability = isHardStop ? 0 : rule.recoveryProb;
    const decisionConfidence = isHardStop ? 99 : rule.decisionConf;
    const expectedRecovery = Math.round(amount * (recoveryProbability / 100));

    const initialHour = 14 + (i % 8);
    const initialMin = (i * 7) % 60;
    const timeStr1 = `${initialHour < 10 ? '0' : ''}${initialHour}:${initialMin < 10 ? '0' : ''}${initialMin}:01`;
    const timeStr2 = `${initialHour < 10 ? '0' : ''}${initialHour}:${initialMin < 10 ? '0' : ''}${initialMin}:02`;
    const timeStr3 = `${initialHour < 10 ? '0' : ''}${initialHour}:${initialMin < 10 ? '0' : ''}${initialMin}:03`;

    records.push({
      id: `TXN_${i < 10 ? '000' : i < 100 ? '00' : i < 1000 ? '0' : ''}${i}`,
      razorpayOrderId: isB2b ? undefined : `order_live_${i}a9x`,
      razorpaySubscriptionId: rule.rail === 'UPI_AUTOPAY' || rule.rail === 'CARD_RECURRING' ? `sub_live_${i}k12` : undefined,
      razorpayInvoiceId: isB2b ? `inv_2026_${i}` : undefined,
      amount,
      currency: "INR",
      rail: rule.rail,
      customer: {
        id: `cust_${i}`,
        name,
        phone: `+91 ${9800000000 + ((i * 1234567) % 99999999)}`,
        email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '.')}${i}@example.in`,
        city,
        preferredLanguage: i % 3 === 0 ? "Hindi" : i % 2 === 0 ? "Hinglish" : "English",
        customerType: isB2b ? "B2B_ENTERPRISE" : (rule.rail === 'UPI_AUTOPAY' ? "SAAS_SUBSCRIBER" : "D2C_CONSUMER"),
        historicalSuccessRate: isHardStop ? 0.05 : 0.75 + ((i % 24) / 100),
        successfulPaymentsCount: isHardStop ? 0 : 2 + (i % 8),
        averagePaymentDays: parseFloat((1.2 + (i % 30) / 10).toFixed(1)),
        lastSuccessfulPaymentDaysAgo: 10 + (i % 20),
        previousRetrySuccessRate: isHardStop ? "0/3" : "3/4",
        salaryDateEstimate: i % 2 === 0 ? 1 : 5,
        preferredPaymentMethod: rule.rail === 'UPI_AUTOPAY' || rule.rail === 'UPI_INTENT' ? "UPI" : "Credit Card",
      },
      originalFailureCode: rule.code,
      originalFailureDescription: rule.desc,
      failureCategory: rule.cat,
      failedAt: "2026-08-25T08:30:00Z",
      retryAttempts: isHardStop ? 3 : 0,
      maxAllowedAttempts: 3,
      status: isHardStop ? "GRACEFULLY_STOPPED" : (requiresApproval ? "WAITING_FOR_APPROVAL" : rule.status),
      recommendedChannel: rule.chan,
      aiDiagnosisNotes: isHardStop 
        ? "Velocity risk detected. Halting touches to prevent dispute fees."
        : `Customer has ${2 + (i % 8)} successful payments. Average payment time ${parseFloat((1.2 + (i % 30) / 10).toFixed(1))} days. Classified for ${rule.actionName}.`,
      recoveryProbability, // FIX #4
      decisionConfidence,  // FIX #4
      riskScore: isHardStop ? 98 : Math.min(92, Math.max(15, 20 + (i % 65))),
      recoveryChance: recoveryProbability,
      expectedRecoveryAmount: expectedRecovery,
      ruleMatched: rule.ruleId,
      ruleDescription: rule.desc,
      requiresHumanApproval: requiresApproval,
      approvalStatus: requiresApproval ? "PENDING" : "APPROVED",
      evidenceUsed: [
        `${2 + (i % 8)} successful historical payments`,
        `Preferred method: ${rule.rail === 'UPI_AUTOPAY' || rule.rail === 'UPI_INTENT' ? "UPI" : "Credit Card"}`,
        `Average completion: ${parseFloat((1.2 + (i % 30) / 10).toFixed(1))} days`,
        `Attempt cycle: 1 of 3`
      ],
      aiConclusion: isHardStop ? "Unrecoverable velocity risk." : `High recovery probability (${recoveryProbability}%) via ${rule.actionName}.`,
      policyEvaluation: {
        status: isHardStop ? "BLOCKED" : requiresApproval ? "GATED" : "APPROVED",
        ruleId: isHardStop ? "FRAUD_VELOCITY_GATE" : requiresApproval ? "HIGH_VALUE_GATE" : "POL_AUTO_01",
        policyVersion: "v2.4",
        evaluatedAt: timeStr2,
        riskTier: isHardStop ? "HIGH" : requiresApproval ? "HIGH" : "LOW",
        originalAiAction: rule.chan,
        effectiveAction: rule.chan,
        reason: isHardStop ? "Velocity fraud filter tripped." : requiresApproval ? `Amount ₹${amount.toLocaleString('en-IN')} > ₹10,000 threshold.` : "Within automated compliance limits.",
        nextAction: isHardStop ? "Halt dunning." : requiresApproval ? "Supervisor approval required." : "Dispatch recovery touch.",
        ruleChecks: []
      },
      stopReason: isHardStop ? "Velocity fraud filter: 8 rapid attempts" : undefined,
      stopPolicyCode: isHardStop ? "FRAUD_VELOCITY_GATE" : undefined,
      channelScores: {
        whatsapp: 82,
        sms: 63,
        email: 48,
        voice: 37,
        selectedReason: `AI selected ${rule.chan === 'HINGLISH_WHATSAPP_AGENT' ? 'WhatsApp' : 'Smart Retry'} because customer historical response rate is ${80 + (i % 15)}%.`
      },
      auditTrail: [
        {
          id: `log_${i}_1`,
          timestamp: timeStr1,
          actor: "REVENUE_DETECTOR",
          action: "Event received",
          reasoning: `Failure captured on ${rule.rail} rail with code ${rule.code} (${rule.desc})`,
        },
        {
          id: `log_${i}_2`,
          timestamp: timeStr2,
          actor: "AI_DIAGNOSER",
          action: `Failure classified: ${rule.cat}`,
          reasoning: `Recovery Probability: ${recoveryProbability}%, Decision Confidence: ${decisionConfidence}%.`,
        },
        {
          id: `log_${i}_3`,
          timestamp: timeStr2,
          actor: "RECOVERY_STRATEGIST",
          action: `AI decision: ${rule.actionName}`,
          reasoning: `Selected ${rule.chan} as optimal recovery intervention.`,
        },
        {
          id: `log_${i}_4`,
          timestamp: timeStr3,
          actor: "POLICY_ENGINE",
          action: isHardStop ? "Policy check: 🛑 BLOCKED" : requiresApproval ? "Policy check: ⚠ HUMAN APPROVAL REQUIRED" : "Policy check: ✓ APPROVED",
          reasoning: isHardStop ? "Fraud velocity guardrail tripped." : requiresApproval ? `Amount ₹${amount.toLocaleString('en-IN')} > ₹5,000 threshold.` : "Within automatic compliance bounds.",
          isGatedByRule: isHardStop || requiresApproval,
        }
      ]
    });
  }

  return records;
}

export const INITIAL_1251_TRANSACTIONS = INITIAL_300_TRANSACTIONS;
export const INITIAL_250_TRANSACTIONS = INITIAL_300_TRANSACTIONS;
export const INITIAL_55_TRANSACTIONS = INITIAL_300_TRANSACTIONS.slice(0, 55);
