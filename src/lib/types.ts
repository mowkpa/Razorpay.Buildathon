export type PaymentRail = 'UPI_AUTOPAY' | 'CARD_RECURRING' | 'UPI_INTENT' | 'NETBANKING' | 'B2B_INVOICE';

export type FailureCategory = 
  | 'INSUFFICIENT_FUNDS' 
  | 'BANK_TECHNICAL_ERROR' 
  | 'MANDATE_EXPIRED_OR_REVOKED' 
  | 'CARD_EXPIRED_OR_AUTH_FAIL' 
  | 'CHECKOUT_ABANDONED' 
  | 'B2B_OVERDUE_RECEIVABLE' 
  | 'FRAUD_OR_SUSPICIOUS_RISK'
  | 'HIGH_VALUE_POLICY_LIMIT'
  | 'CUSTOMER_DISPUTE_RAISED'
  | 'UNRECOVERABLE_ACCOUNT_CLOSED';

export type InterventionChannel = 
  | 'SMART_RETRY_SEQUENCER' 
  | 'UPI_DEEP_LINK_SMS' 
  | 'HINGLISH_WHATSAPP_AGENT' 
  | 'HINGLISH_VOICE_CALL' 
  | 'B2B_PTP_ESCALATOR' 
  | 'TERMINAL_STOP_GUARDRAIL'
  | 'HUMAN_APPROVAL_QUEUE';

// Unified Central Recovery State Machine
export type RecoveryStatus = 
  | 'FAILED_INITIAL' 
  | 'ANALYZING'
  | 'ACTION_PENDING'
  | 'POLICY_APPROVED'
  | 'RECOVERY_ACTIVE'
  | 'AWAITING_VERIFICATION' // ⏳ Customer said "Paid", verification in progress / unverified
  | 'RECOVERED_SUCCESS'      // 🟢 Verified & Settled
  | 'PTP_PROMISED'           // 🟡 PTP Active
  | 'PTP_ACTIVE'             // 🟡 PTP Active
  | 'AWAITING_CUSTOMER'      // 🟡 Awaiting Customer
  | 'RETRYING_IN_WINDOW'     // 🔄 Retrying in salary window
  | 'WAITING_FOR_APPROVAL'   // 🔵 Escalated to Human Review
  | 'HUMAN_ESCALATED'        // 🔵 Escalated / Unable to pay
  | 'MANUALLY_REJECTED'      // ⚪ Supervisor Rejected
  | 'GRACEFULLY_STOPPED'     // 🔴 Blocked / Stopped
  | 'FRAUD_BLOCKED';         // 🔴 Blocked / Stopped

export type CustomerIntent = 
  | 'PAID'
  | 'PROMISE_TO_PAY'
  | 'UNABLE_TO_PAY'
  | 'DISPUTE'
  | 'WRONG_AMOUNT'
  | 'NEED_SUPPORT'
  | 'NO_RESPONSE';

export type PolicyDecisionOutcome = 'APPROVED' | 'MODIFIED' | 'BLOCKED' | 'GATED';
export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH';

export interface PTPRecord {
  amount: number;
  promisedDate: string; // e.g. "Aug 27, 2026"
  status: 'ACTIVE' | 'FULFILLED' | 'BROKEN';
  nextFollowupDate: string;
  customerNotes: string;
  createdAt: string;
}

export interface PaymentVerificationResult {
  status: 'CHECKING' | 'CONFIRMED' | 'NOT_FOUND' | 'FAILED';
  customerClaimedMethod?: string;
  verifiedPaymentId?: string;
  amountVerified?: number;
  verifiedAt?: string;
  notes?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  preferredLanguage: 'Hinglish' | 'English' | 'Hindi';
  customerType: 'D2C_CONSUMER' | 'SAAS_SUBSCRIBER' | 'B2B_ENTERPRISE';
  historicalSuccessRate: number;
  successfulPaymentsCount: number;
  averagePaymentDays: number;
  lastSuccessfulPaymentDaysAgo?: number;
  previousRetrySuccessRate?: string; // e.g. "3/4"
  salaryDateEstimate?: number;
  preferredPaymentMethod: string;
  hasActiveDispute?: boolean;
}

export interface ChannelScoreMatrix {
  whatsapp: number;
  sms: number;
  email: number;
  voice: number;
  selectedReason: string;
}

export interface PolicyRuleCheck {
  ruleName: string;
  passed: boolean;
  actualValue: string;
  thresholdLimit: string;
  description: string;
}

export interface PolicyEvaluation {
  status: PolicyDecisionOutcome;
  ruleId: string;
  policyVersion: string;         // e.g. "v2.4" (5.4 Policy Versioning)
  evaluatedAt: string;
  riskTier: RiskTier;            // 5.6 Risk-Based Autonomy (LOW / MEDIUM / HIGH)
  originalAiAction: string;       // Action AI originally recommended
  effectiveAction: string;        // Final action permitted by policy
  modificationReason?: string;   // Reason if outcome is MODIFIED (5.2)
  reason: string;
  nextAction: string;
  ruleChecks: PolicyRuleCheck[];
}

export interface ChatMessage {
  id: string;
  sender: 'AGENT' | 'CUSTOMER' | 'SYSTEM';
  text: string;
  timestamp: string;
  options?: Array<{ label: string; action: string }>;
}

export interface TransactionRecord {
  id: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySubscriptionId?: string;
  razorpayInvoiceId?: string;
  customer: CustomerProfile;
  amount: number;
  currency: string;
  rail: PaymentRail;
  originalFailureCode: string;
  originalFailureDescription: string;
  failureCategory: FailureCategory;
  failedAt: string;
  retryAttempts: number;
  maxAllowedAttempts: number;
  status: RecoveryStatus;
  recommendedChannel: InterventionChannel;
  optimalRetryTimestamp?: string;
  recoveredAt?: string;
  recoveredAmount?: number;
  razorpayRecoveryPaymentLinkId?: string;
  aiDiagnosisNotes: string;
  
  // AI Probabilistic Diagnosis
  recoveryProbability: number; // e.g. 76%
  decisionConfidence: number;  // e.g. 91%
  
  // Evidence & Conclusion
  evidenceUsed: string[];
  aiConclusion: string;
  
  // Step 5: Bounded Autonomy & Configurable Policy Governance
  policyEvaluation: PolicyEvaluation;
  
  // Step 9: Customer Recovery State
  detectedIntent?: CustomerIntent;
  intentConfidence?: number;
  ptpRecord?: PTPRecord;
  paymentVerification?: PaymentVerificationResult;
  conversationHistory?: ChatMessage[];
  
  // Compatibility fields
  riskScore: number;
  recoveryChance: number;
  expectedRecoveryAmount: number;
  ruleMatched: string;
  ruleDescription: string;
  requiresHumanApproval: boolean;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  channelScores: ChannelScoreMatrix;
  
  // Stop trace fields
  stopReason?: string;
  stopPolicyCode?: string;

  auditTrail: AuditLogEntry[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: 'REVENUE_DETECTOR' | 'AI_DIAGNOSER' | 'RECOVERY_STRATEGIST' | 'POLICY_ENGINE' | 'ACTION_EXECUTOR' | 'INTERVENTION_ORCHESTRATOR' | 'RAZORPAY_TEST_API' | 'COMPLIANCE_GUARDRAIL';
  action: string;
  reasoning: string;
  channel?: InterventionChannel;
  metadata?: Record<string, any>;
  isGatedByRule?: boolean;
}

export interface BatchSimulationSummary {
  totalRecords: number;
  totalAtRiskAmount: number;
  totalRecoveredAmount: number;
  totalPtpAmount: number;
  recoveryRatePercent: number;
  recoveredCount: number;
  retryingCount: number;
  ptpCount: number;
  escalatedCount: number;
  stoppedCount: number;
  waitingApprovalCount: number;
  averageRecoveryLatencyHours: number;
  channelBreakdown: Record<InterventionChannel, { count: number; recoveredAmount: number }>;
}

export interface GuardrailConfig {
  policyVersion: string;                // e.g. "v2.4" (5.4)
  lastUpdated: string;                  // e.g. "Today, 14:32"
  maxAutonomousAmount: number;          // Default: ₹10,000 (5.1)
  maxSingleAttemptAmount: number;       // Default: ₹5,000 (5.1)
  maxDunningAttempts: number;           // Default: 3 attempts (5.1)
  minTimeBetweenAttemptsHours: number;  // Default: 6 hours (5.1)
  minRecoveryProbability: number;       // Default: 65% (5.1)
  minDecisionConfidence: number;        // Default: 80% (5.1)
  requireHumanApprovalOnHighRisk: boolean; // Default: true (5.1)
  stopOnDispute: boolean;               // Default: true (5.1)
  unverifiedPaymentHold: boolean;       // Default: true (5.1)
  coolingPeriodHours: number;           // Default: 24h
  dndStartHour: number;                 // Default: 21 (9 PM)
  dndEndHour: number;                   // Default: 9 (9 AM)
  enableHinglishVoice: boolean;
  enableWhatsAppDeepLink: boolean;
}
