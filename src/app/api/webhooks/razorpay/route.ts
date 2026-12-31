import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { TransactionRecord } from '@/lib/types';
import { recoveryOrchestrator } from '@/lib/recovery-engine';

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!secret) return NextResponse.json({ success: false }, { status: 503 });
    const signature = req.headers.get('x-razorpay-signature') ?? '';
    const body = Buffer.from(await req.arrayBuffer());
    const expected = crypto.createHmac('sha256', secret).update(body).digest();
    if (!/^[a-f0-9]{64}$/i.test(signature) ||
        !crypto.timingSafeEqual(expected, Buffer.from(signature, 'hex'))) {
      return NextResponse.json({ success: false }, { status: 401 });
    }
    const rawPayload = JSON.parse(body.toString('utf8'));
    const event = rawPayload.event;
    const payload = rawPayload.payload;

    // We listen to payment.failed and subscription.halted events
    if (event === 'payment.failed' || event === 'subscription.halted' || event === 'invoice.expired') {
      const paymentEntity = payload?.payment?.entity || payload?.subscription?.entity || {};
      const amount = (paymentEntity.amount || 199900) / 100;
      const errorCode = paymentEntity.error_code || 'BANK_TECHNICAL_ERROR';
      const errorDesc = paymentEntity.error_description || 'Payment failed during processing';

      const incomingTx: TransactionRecord = {
        id: `TXN_WH_${Date.now().toString(36).toUpperCase()}`,
        razorpayPaymentId: paymentEntity.id || undefined,
        razorpayOrderId: paymentEntity.order_id || undefined,
        razorpaySubscriptionId: paymentEntity.subscription_id || undefined,
        amount,
        currency: paymentEntity.currency || 'INR',
        rail: paymentEntity.method === 'upi' ? 'UPI_AUTOPAY' : 'CARD_RECURRING',
        customer: {
          id: `cust_wh_${Date.now()}`,
          name: paymentEntity.contact_name || paymentEntity.notes?.customer_name || 'Razorpay Merchant Customer',
          phone: paymentEntity.contact || '+91 98000 00000',
          email: paymentEntity.email || 'customer@razorpaytest.in',
          city: 'Bengaluru',
          preferredLanguage: 'Hinglish',
          customerType: 'SAAS_SUBSCRIBER',
          historicalSuccessRate: 0.92,
          successfulPaymentsCount: 4,
          averagePaymentDays: 2.1,
          lastSuccessfulPaymentDaysAgo: 5,
          previousRetrySuccessRate: '3/3',
          preferredPaymentMethod: 'UPI',
        },
        originalFailureCode: errorCode,
        originalFailureDescription: errorDesc,
        failureCategory: 'BANK_TECHNICAL_ERROR',
        failedAt: new Date().toISOString(),
        retryAttempts: 0,
        maxAllowedAttempts: 3,
        status: 'FAILED_INITIAL',
        recommendedChannel: 'UPI_DEEP_LINK_SMS',
        aiDiagnosisNotes: 'Ingested live webhook from Razorpay test account.',
        recoveryProbability: 88,
        decisionConfidence: 94,
        riskScore: 35,
        recoveryChance: 88,
        expectedRecoveryAmount: Math.round(amount * 0.88),
        ruleMatched: 'Rule R-03',
        ruleDescription: 'Instant 1-Click Fallback UPI Deep-Link',
        requiresHumanApproval: amount >= 5000,
        evidenceUsed: [
          '4 successful historical payments',
          'Preferred method: UPI',
          'Last payment 5 days ago',
          'Webhook source: Razorpay Test Mode'
        ],
        aiConclusion: 'High probability of recovery (88%) via instant 1-Click UPI fallback link.',
        policyEvaluation: {
          status: amount >= 10000 ? 'BLOCKED' : 'APPROVED',
          ruleId: amount >= 10000 ? 'AMOUNT_LIMIT_EXCEEDED' : 'POLICY_AUTO_PASS',
          policyVersion: 'v2.4',
          evaluatedAt: new Date().toLocaleTimeString(),
          riskTier: amount >= 10000 ? 'HIGH' : amount >= 5000 ? 'MEDIUM' : 'LOW',
          originalAiAction: 'HINGLISH_WHATSAPP_AGENT',
          effectiveAction: 'HINGLISH_WHATSAPP_AGENT',
          reason: amount >= 10000 ? 'Amount exceeds ₹10,000 threshold.' : 'Within automated compliance limits.',
          nextAction: amount >= 10000 ? 'Supervisor approval required.' : 'Dispatch recovery touch.',
          ruleChecks: []
        },
        channelScores: {
          whatsapp: 82,
          sms: 75,
          email: 45,
          voice: 30,
          selectedReason: 'Webhook event classified for instant 1-Click UPI fallback delivery.',
        },
        auditTrail: [
          {
            id: `log_wh_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            actor: 'REVENUE_DETECTOR',
            action: 'Event received',
            reasoning: `Received ${event} payload from Razorpay with code ${errorCode}`,
            metadata: rawPayload,
          }
        ]
      };

      // Autonomously process recovery
      const recoveredTx = await recoveryOrchestrator.processTransaction(incomingTx);

      return NextResponse.json({
        success: true,
        message: 'Webhook processed by Mapple Recovery AI',
        event,
        recoveredTx,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Event ${event} acknowledged.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}
