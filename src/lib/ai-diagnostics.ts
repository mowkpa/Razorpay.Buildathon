import { FailureCategory, InterventionChannel, TransactionRecord, CustomerProfile } from './types';

export interface DiagnosisResult {
  category: FailureCategory;
  recommendedChannel: InterventionChannel;
  confidenceScore: number;
  rootCauseAnalysis: string;
  suggestedAction: string;
  hinglishCopy: string;
  englishCopy: string;
  isRetryable: boolean;
  optimalDelayHours: number;
  stoppingRuleTriggered?: boolean;
}

export class AIDiagnosticsEngine {
  /**
   * Diagnoses root causes and formulates a bounded recovery strategy
   */
  public diagnose(tx: TransactionRecord): DiagnosisResult {
    const code = tx.originalFailureCode.toUpperCase();
    const customer = tx.customer;

    // 1. Terminal / Fraud or Hard Stops
    if (
      code.includes('FRAUD') || 
      code.includes('SUSPICIOUS') || 
      code.includes('STOLEN') || 
      code.includes('RESTRICTED_CARD') ||
      tx.retryAttempts >= tx.maxAllowedAttempts
    ) {
      return {
        category: 'FRAUD_OR_SUSPICIOUS_RISK',
        recommendedChannel: 'TERMINAL_STOP_GUARDRAIL',
        confidenceScore: 0.98,
        rootCauseAnalysis: tx.retryAttempts >= tx.maxAllowedAttempts 
          ? `Maximum dunning attempts (${tx.maxAllowedAttempts}) reached. Enforcing RBI cooling-off rule.`
          : `High risk velocity / fraudulent indicator flagged for account. Action stopped to prevent merchant dispute fines.`,
        suggestedAction: 'Halt all dunning actions, preserve merchant balance, log exception in compliance report.',
        hinglishCopy: '',
        englishCopy: 'Dunning terminated to protect compliance and merchant dispute ratio.',
        isRetryable: false,
        optimalDelayHours: 0,
        stoppingRuleTriggered: true,
      };
    }

    // 2. Insufficient Funds (Smart Retry Sequencer)
    if (code.includes('INSUFFICIENT_FUNDS') || code.includes('LOW_BALANCE') || code.includes('DEBIT_FAIL_LIMIT')) {
      const salaryDate = customer.salaryDateEstimate || 1;
      const today = new Date().getDate();
      const daysUntilSalary = (salaryDate - today + 30) % 30;
      const delayHours = daysUntilSalary <= 3 && daysUntilSalary > 0 ? daysUntilSalary * 24 : 12;

      return {
        category: 'INSUFFICIENT_FUNDS',
        recommendedChannel: 'SMART_RETRY_SEQUENCER',
        confidenceScore: 0.94,
        rootCauseAnalysis: `Customer balance dipped during recurring debit cycle. High historical retention rate (${Math.round(customer.historicalSuccessRate * 100)}%). Predicted liquidity event in next cycle.`,
        suggestedAction: `Sequence mandate retry for ${delayHours}h window during peak morning bank clearing hours (08:30 AM).`,
        hinglishCopy: `Namaste ${customer.name}! Aapka ₹${tx.amount.toLocaleString('en-IN')} ka subscription auto-debit process nahi ho paya. Humne isko schedule kiya hai taaki bina rukawat service chalti rahe. Agar aap abhi pay karna chahte hain toh niche diye link pe tap karein.`,
        englishCopy: `Hi ${customer.name}, your ₹${tx.amount.toLocaleString('en-IN')} subscription payment couldn't be processed. We've scheduled an auto-retry. You can also pay instantly using the link below.`,
        isRetryable: true,
        optimalDelayHours: delayHours,
      };
    }

    // 3. Bank Technical Error / Gateway Degradation
    if (code.includes('GATEWAY') || code.includes('TIMEOUT') || code.includes('BANK_DOWN') || code.includes('504')) {
      return {
        category: 'BANK_TECHNICAL_ERROR',
        recommendedChannel: 'UPI_DEEP_LINK_SMS',
        confidenceScore: 0.96,
        rootCauseAnalysis: 'Issuer bank network experienced latency degradation. Transaction dropped during 3DS/UPI handshake.',
        suggestedAction: 'Send instant 1-Click Razorpay UPI Intent Deep-Link via SMS/WhatsApp with 15-minute priority routing.',
        hinglishCopy: `Razorpay Alert: ${customer.name}, bank server slow hone ke kaaran aapka ₹${tx.amount.toLocaleString('en-IN')} payment atka. 1-click me UPI (GPay/PhonePe/Paytm) se complete karein:`,
        englishCopy: `Razorpay Alert: ${customer.name}, your ₹${tx.amount.toLocaleString('en-IN')} payment was interrupted due to bank server latency. Click here to complete instantly via UPI:`,
        isRetryable: true,
        optimalDelayHours: 0,
      };
    }

    // 4. Mandate Expired or Token Failure
    if (code.includes('MANDATE') || code.includes('TOKEN_REVOKED') || code.includes('CARD_EXPIRED')) {
      return {
        category: 'MANDATE_EXPIRED_OR_REVOKED',
        recommendedChannel: 'HINGLISH_WHATSAPP_AGENT',
        confidenceScore: 0.91,
        rootCauseAnalysis: 'Existing recurring payment token / e-Mandate expired or customer replaced their payment instrument.',
        suggestedAction: 'Dispatch conversational Hinglish WhatsApp recovery agent with 1-click token re-authorization link.',
        hinglishCopy: `Hello ${customer.name} Ji! 👋 Aapke plan ka auto-mandate expire ho gaya hai. Service pause hone se bachane ke liye bas 1 minute me apna payment method update karein:`,
        englishCopy: `Hello ${customer.name}! 👋 Your recurring payment mandate has expired. Please take a minute to update your payment method to avoid service interruption:`,
        isRetryable: true,
        optimalDelayHours: 2,
      };
    }

    // 5. Checkout Abandonment (D2C / E-commerce)
    if (code.includes('ABANDONED') || code.includes('USER_DROPPED') || code.includes('WINDOW_CLOSED')) {
      return {
        category: 'CHECKOUT_ABANDONED',
        recommendedChannel: 'HINGLISH_WHATSAPP_AGENT',
        confidenceScore: 0.89,
        rootCauseAnalysis: 'Customer dropped off at final payment step after OTP screen. Cart intent remains high.',
        suggestedAction: 'Trigger conversational WhatsApp assist with pre-filled Razorpay Magic Checkout link and instant assistance.',
        hinglishCopy: `Hey ${customer.name}! Aapka cart wait kar raha hai 🛍️ Kya payment me koi issue aaya? Yahan tap karke 1-click me order confirm karein:`,
        englishCopy: `Hey ${customer.name}! Your order is waiting for you 🛍️ Had trouble checking out? Tap here to complete your order in 1 click:`,
        isRetryable: true,
        optimalDelayHours: 1,
      };
    }

    // 6. B2B Overdue Invoices
    if (code.includes('INVOICE') || code.includes('OVERDUE') || customer.customerType === 'B2B_ENTERPRISE') {
      return {
        category: 'B2B_OVERDUE_RECEIVABLE',
        recommendedChannel: 'B2B_PTP_ESCALATOR',
        confidenceScore: 0.95,
        rootCauseAnalysis: `High-value B2B invoice (₹${tx.amount.toLocaleString('en-IN')}) overdue by >15 days. Standard AP/Finance review lag.`,
        suggestedAction: 'Initiate bounded multi-tier escalation (Finance Contact WhatsApp + Automated Promise-to-Pay tracker + Payout Link).',
        hinglishCopy: `Dear ${customer.name} (Finance Team), Invoice #${tx.razorpayInvoiceId || 'INV-2026'} of ₹${tx.amount.toLocaleString('en-IN')} is pending. Please confirm payment date (Promise-To-Pay) or settle directly:`,
        englishCopy: `Dear ${customer.name} (Accounts Payable), Invoice #${tx.razorpayInvoiceId || 'INV-2026'} for ₹${tx.amount.toLocaleString('en-IN')} is now due. Please record a Promise-to-Pay date or pay via corporate netbanking:`,
        isRetryable: true,
        optimalDelayHours: 24,
      };
    }

    // Default Fallback
    return {
      category: 'BANK_TECHNICAL_ERROR',
      recommendedChannel: 'UPI_DEEP_LINK_SMS',
      confidenceScore: 0.85,
      rootCauseAnalysis: 'Transient payment failure detected. Safe fallback link generated.',
      suggestedAction: 'Deliver smart fallback link with automatic reconciliation.',
      hinglishCopy: `Namaste ${customer.name}, aapka ₹${tx.amount.toLocaleString('en-IN')} payment complete nahi hua. Yahan tap karke retry karein:`,
      englishCopy: `Hi ${customer.name}, your payment of ₹${tx.amount.toLocaleString('en-IN')} was incomplete. Click here to retry:`,
      isRetryable: true,
      optimalDelayHours: 0,
    };
  }
}

export const aiDiagnosticsEngine = new AIDiagnosticsEngine();
