'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  Terminal, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  ArrowDown, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Copy, 
  Send,
  Zap,
  ShieldX,
  HelpCircle,
  MessageSquare,
  Smartphone,
  PhoneCall,
  Sliders,
  GitBranch
} from 'lucide-react';
import { TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface AuditTrailViewerProps {
  transaction?: TransactionRecord | null;
  tx?: TransactionRecord | null;
  onClose?: () => void;
  onApprove?: (id: string) => void;
  onRunRecovery?: (tx: TransactionRecord) => void;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({ 
  transaction,
  tx: propTx,
  onClose,
  onApprove,
  onRunRecovery
}) => {
  const tx = transaction || propTx;
  if (!tx) return null;

  const [activeViewMode, setActiveViewMode] = useState<'DECISION_TRACE' | 'AUDIT_STORY'>('DECISION_TRACE');

  const isRecovered = tx.status === 'RECOVERED_SUCCESS';
  const isStopped = tx.status === 'GRACEFULLY_STOPPED' || tx.status === 'FRAUD_BLOCKED';
  const isWaitingApproval = tx.status === 'WAITING_FOR_APPROVAL' || tx.status === 'HUMAN_ESCALATED';
  const isRetrying = tx.status === 'RETRYING_IN_WINDOW';
  const isPTP = tx.status === 'PTP_PROMISED' || tx.status === 'PTP_ACTIVE';
  const isAwaitingVerification = tx.status === 'AWAITING_VERIFICATION';

  const recoveryProb = tx.recoveryProbability || tx.recoveryChance || (isStopped ? 12 : 76);
  const decisionConf = tx.decisionConfidence || (isStopped ? 98 : 91);
  const riskTier = tx.policyEvaluation?.riskTier || (tx.amount >= 50000 ? 'HIGH' : tx.amount >= 5000 ? 'MEDIUM' : 'LOW');
  const policyVersion = tx.policyEvaluation?.policyVersion || 'v2.4';
  const policyOutcome = tx.policyEvaluation?.status || (isStopped || isWaitingApproval ? 'BLOCKED' : 'APPROVED');

  const evidence = tx.evidenceUsed && tx.evidenceUsed.length > 0 ? tx.evidenceUsed : [
    `${tx.customer.successfulPaymentsCount || 8} successful historical payments`,
    `Preferred method: ${tx.customer.preferredPaymentMethod || 'UPI'}`,
    `3 of last 4 retries succeeded`,
    `Customer usually completes payment within 1 day`
  ];

  const ruleChecks = tx.policyEvaluation?.ruleChecks && tx.policyEvaluation.ruleChecks.length > 0 
    ? tx.policyEvaluation.ruleChecks 
    : [
        {
          ruleName: 'Amount Limit',
          passed: tx.amount <= 10000,
          actualValue: `₹${tx.amount.toLocaleString('en-IN')}`,
          thresholdLimit: '≤ ₹10,000',
          description: tx.amount <= 10000 ? `₹${tx.amount.toLocaleString('en-IN')} < ₹10,000` : 'Amount exceeds ₹10,000 threshold'
        },
        {
          ruleName: 'Recovery Probability',
          passed: recoveryProb >= 65,
          actualValue: `${recoveryProb}%`,
          thresholdLimit: '≥ 65%',
          description: `${recoveryProb}% > 65%`
        },
        {
          ruleName: 'AI Confidence',
          passed: decisionConf >= 80,
          actualValue: `${decisionConf}%`,
          thresholdLimit: '≥ 80%',
          description: `${decisionConf}% > 80%`
        },
        {
          ruleName: 'Attempt Count',
          passed: (tx.retryAttempts || 0) < 3,
          actualValue: `${(tx.retryAttempts || 0) + 1} / 3`,
          thresholdLimit: '< 3 max',
          description: `${(tx.retryAttempts || 0) + 1} / 3 touches`
        },
        {
          ruleName: 'Risk Level',
          passed: riskTier !== 'HIGH',
          actualValue: `${riskTier} Risk`,
          thresholdLimit: 'LOW / MEDIUM',
          description: riskTier === 'HIGH' ? 'HIGH Risk (Requires human review)' : `${riskTier} Risk acceptable`
        }
      ];

  const getStatusBadge = () => {
    if (isRecovered) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950/80 border border-emerald-500/50 text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" /> Status: 🟢 Recovered
        </span>
      );
    }
    if (isAwaitingVerification) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950/80 border border-amber-500/50 text-amber-400">
          <Clock className="w-3.5 h-3.5 animate-pulse" /> Status: ⏳ Awaiting Verification
        </span>
      );
    }
    if (isStopped) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-950/80 border border-red-500/50 text-red-400">
          <ShieldAlert className="w-3.5 h-3.5" /> Status: 🛑 Blocked
        </span>
      );
    }
    if (isWaitingApproval) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-950/80 border border-blue-500/50 text-blue-400">
          <Clock className="w-3.5 h-3.5 animate-pulse" /> Status: 🔵 Gated / Escalated
        </span>
      );
    }
    if (isPTP) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950/80 border border-amber-500/50 text-amber-400">
          <Clock className="w-3.5 h-3.5" /> Status: 🟡 PTP Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-800 border border-zinc-700 text-zinc-300">
        Status: ⚪ Active
      </span>
    );
  };

  const auditStory = tx.auditTrail && tx.auditTrail.length >= 4 ? tx.auditTrail : [
    {
      id: `${tx.id}_1`,
      timestamp: '14:32:01',
      actor: 'REVENUE_DETECTOR' as const,
      action: 'Payment failure detected',
      reasoning: `Captured webhook failure: ₹${tx.amount.toLocaleString('en-IN')} on ${tx.rail} (${tx.originalFailureCode})`,
    },
    {
      id: `${tx.id}_2`,
      timestamp: '14:32:02',
      actor: 'AI_DIAGNOSER' as const,
      action: 'AI analyzed transaction',
      reasoning: `Recovery Probability: ${recoveryProb}%, AI Confidence: ${decisionConf}%. Risk Tier: ${riskTier}.`,
    },
    {
      id: `${tx.id}_3`,
      timestamp: '14:32:02',
      actor: 'RECOVERY_STRATEGIST' as const,
      action: `AI recommended: ${tx.recommendedChannel.replace(/_/g, ' ')}`,
      reasoning: `Action recommended by AI agent based on historical customer response signals.`,
    },
    {
      id: `${tx.id}_4`,
      timestamp: '14:32:02',
      actor: 'POLICY_ENGINE' as const,
      action: `Policy check: ${policyOutcome === 'MODIFIED' ? '🟡 MODIFIED' : isStopped || isWaitingApproval ? '🛑 BLOCKED' : '🟢 APPROVED'}`,
      reasoning: `Evaluated against merchant policy ${policyVersion}: ${tx.policyEvaluation?.reason || 'All rules passed.'}`,
      isGatedByRule: isStopped || isWaitingApproval,
    },
    ...(isRecovered ? [
      {
        id: `${tx.id}_5`,
        timestamp: '14:32:03',
        actor: 'ACTION_EXECUTOR' as const,
        action: 'Recovery action executed',
        reasoning: `Dispatched 1-Click Razorpay UPI link to customer.`,
      },
      {
        id: `${tx.id}_6`,
        timestamp: '14:33:10',
        actor: 'INTERVENTION_ORCHESTRATOR' as const,
        action: 'Customer response: Intent PAID',
        reasoning: `Customer confirmed payment via GPay. Initiated gateway check.`,
      },
      {
        id: `${tx.id}_7`,
        timestamp: '14:34:02',
        actor: 'RAZORPAY_TEST_API' as const,
        action: 'Payment verification: CONFIRMED',
        reasoning: `Payment ID ${tx.razorpayPaymentId || 'pay_test_89231'} captured. Settlement committed.`,
      },
      {
        id: `${tx.id}_8`,
        timestamp: '14:34:02',
        actor: 'ACTION_EXECUTOR' as const,
        action: `₹${tx.amount.toLocaleString('en-IN')} recovered`,
        reasoning: `₹${tx.amount.toLocaleString('en-IN')} settled to merchant ledger (Policy ${policyVersion}).`,
      }
    ] : [])
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col h-full space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <span>5.3 — Policy Evaluation & Bounded Autonomy</span>
              <span className="font-mono text-[10px] text-amber-400 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/40 font-bold">
                {tx.id}
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">
              <span className="text-white font-bold font-mono">₹{tx.amount.toLocaleString('en-IN')}</span> · {tx.customer.name} · Policy <span className="text-amber-400 font-mono font-bold">{policyVersion}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-900/80 p-0.5 rounded-lg border border-zinc-800 text-[10px] font-mono">
            <button
              onClick={() => {
                soundFX.playClick();
                setActiveViewMode('DECISION_TRACE');
              }}
              className={`px-2 py-1 rounded-md transition-all ${
                activeViewMode === 'DECISION_TRACE'
                  ? 'bg-amber-500 text-zinc-950 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Policy Evaluation (5.3)
            </button>
            <button
              onClick={() => {
                soundFX.playClick();
                setActiveViewMode('AUDIT_STORY');
              }}
              className={`px-2 py-1 rounded-md transition-all ${
                activeViewMode === 'AUDIT_STORY'
                  ? 'bg-amber-500 text-zinc-950 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Audit Story (5.8)
            </button>
          </div>
        </div>
      </div>

      {/* Case Status Pill & Risk Badge (5.6) */}
      <div className="flex items-center justify-between">
        {getStatusBadge()}
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="text-zinc-400">Risk Tier:</span>
          <span className={`px-2 py-0.5 rounded font-bold border ${
            riskTier === 'HIGH' 
              ? 'bg-red-950 text-red-400 border-red-800/40' 
              : riskTier === 'MEDIUM' 
              ? 'bg-amber-950 text-amber-400 border-amber-800/40' 
              : 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
          }`}>
            {riskTier}
          </span>
        </div>
      </div>

      {/* VIEW MODE 1: 5.3 POLICY EVALUATION PANEL */}
      {activeViewMode === 'DECISION_TRACE' && (
        <div className="space-y-3 flex-1 overflow-y-auto max-h-[420px] pr-1">
          {/* AI Decision Box */}
          <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
            <div className="text-[10px] font-bold text-amber-400 uppercase font-mono tracking-wider flex items-center justify-between">
              <span>AI PROPOSED ACTION</span>
              <span className="text-zinc-400 font-mono">Confidence: {decisionConf}%</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-400 font-mono">Proposed Intervention:</span>
                <div className="text-xs font-bold text-white mt-0.5">
                  {tx.recommendedChannel.replace(/_/g, ' ')}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 font-mono">Recovery Probability:</span>
                <div className="text-xs font-black text-emerald-400 font-mono">{recoveryProb}%</div>
              </div>
            </div>
          </div>

          {/* 5.3 POLICY EVALUATION PANEL (RULES BREAKDOWN) */}
          <div className={`p-3.5 rounded-xl border space-y-3 text-xs ${
            policyOutcome === 'MODIFIED'
              ? 'bg-amber-950/20 border-amber-500/40'
              : policyOutcome === 'BLOCKED' || tx.amount > 10000
              ? 'bg-red-950/20 border-red-500/40'
              : 'bg-zinc-900/90 border-zinc-800'
          }`}>
            <div className="text-[10px] font-bold uppercase font-mono flex items-center justify-between pb-1 border-b border-zinc-800">
              <span className="flex items-center gap-1 text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>🛡️ POLICY EVALUATION (VERSION {policyVersion})</span>
              </span>
              <span className={`font-mono font-black ${
                policyOutcome === 'MODIFIED' 
                  ? 'text-amber-400' 
                  : policyOutcome === 'BLOCKED' || tx.amount > 10000 
                  ? 'text-red-400' 
                  : 'text-emerald-400'
              }`}>
                FINAL: {policyOutcome === 'MODIFIED' ? '🟡 MODIFIED' : policyOutcome === 'BLOCKED' || tx.amount > 10000 ? '🛑 BLOCKED' : '🟢 APPROVED'}
              </span>
            </div>

            {/* Rules Breakdown Checklist (5.3) */}
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">RULES CHECKED</div>
              {ruleChecks.map((rule, idx) => (
                <div key={idx} className="flex items-center justify-between p-1.5 rounded-lg bg-zinc-950/80 border border-zinc-850">
                  <div className="flex items-center gap-1.5">
                    <span className={rule.passed ? 'text-emerald-400' : 'text-red-400'}>
                      {rule.passed ? '✓' : '✗'}
                    </span>
                    <span className="text-zinc-300 font-sans">{rule.ruleName}:</span>
                    <span className="text-zinc-500 text-[10px]">{rule.description}</span>
                  </div>
                  <span className={`font-bold ${rule.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                    {rule.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>

            {/* If MODIFIED (5.2 Outcome 2) */}
            {policyOutcome === 'MODIFIED' && (
              <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-600/50 space-y-1 text-xs">
                <div className="text-[10px] font-bold text-amber-400 font-mono uppercase flex items-center gap-1">
                  <GitBranch className="w-3.5 h-3.5" /> 5.2 POLICY MODIFICATION APPLIED
                </div>
                <div className="text-[11px] text-zinc-200">
                  <span className="text-zinc-400 font-mono">Original:</span> {tx.policyEvaluation?.originalAiAction || 'Voice Call'} &rarr; <span className="text-amber-400 font-mono font-bold">Safer Action:</span> {tx.policyEvaluation?.effectiveAction || 'WhatsApp 1-Click Pay'}
                </div>
                <div className="text-[10px] text-amber-300 italic pt-0.5">
                  Reason: {tx.policyEvaluation?.modificationReason || 'Voice call restricted for medium risk on first touch. Modified to WhatsApp.'}
                </div>
              </div>
            )}

            {/* If BLOCKED (5.2 Outcome 3) */}
            {(policyOutcome === 'BLOCKED' || tx.amount > 10000) && (
              <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-600/50 space-y-1 text-xs">
                <div className="text-[10px] font-bold text-red-400 font-mono uppercase flex items-center gap-1">
                  <ShieldX className="w-3.5 h-3.5" /> 5.2 AUTONOMOUS ACTION BLOCKED
                </div>
                <div className="text-[11px] text-zinc-200">
                  {tx.policyEvaluation?.reason || `Amount exceeds autonomous recovery limit (₹${tx.amount.toLocaleString('en-IN')} > ₹10,000 threshold).`}
                </div>
                <div className="text-[10px] text-amber-300 pt-0.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Next Action: Human supervisor review & approval required.
                </div>
              </div>
            )}
          </div>

          {/* Supervisor Action Button if Blocked (5.5) */}
          {isWaitingApproval && onApprove && (
            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/50 flex items-center justify-between">
              <span className="text-xs text-blue-300">Human review required</span>
              <button
                onClick={() => {
                  soundFX.playSuccessChime();
                  onApprove(tx.id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-zinc-950 font-bold text-xs shadow-md transition-all"
              >
                <Check className="w-3.5 h-3.5" /> Grant Supervisor Approval
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: 5.8 POLICY AUDIT STORY */}
      {activeViewMode === 'AUDIT_STORY' && (
        <div className="space-y-2 flex-1 overflow-y-auto max-h-[420px] pr-1">
          <div className="text-[10px] text-zinc-500 font-mono pb-1 border-b border-zinc-800 flex items-center justify-between">
            <span>5.8 CHRONOLOGICAL POLICY & RECOVERY AUDIT</span>
            <span>Policy {policyVersion}</span>
          </div>

          <div className="space-y-1.5 pt-1">
            {auditStory.map((entry, index) => {
              const isLast = index === auditStory.length - 1;
              const isPolicyStop = entry.action.includes('BLOCKED') || entry.action.includes('HUMAN');
              const isPolicyMod = entry.action.includes('MODIFIED');
              const isOutcomeSuccess = entry.action.includes('recovered') || entry.action.includes('CONFIRMED');

              return (
                <div key={entry.id || index} className="space-y-1">
                  <div className={`p-3 rounded-xl border text-xs space-y-1 transition-all ${
                    isOutcomeSuccess
                      ? 'bg-emerald-950/40 border-emerald-500/60 shadow-sm shadow-emerald-500/10'
                      : isPolicyMod
                      ? 'bg-amber-950/30 border-amber-500/50'
                      : isPolicyStop
                      ? 'bg-red-950/30 border-red-500/50'
                      : 'bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-900'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-amber-400/90 font-semibold bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                          {entry.timestamp}
                        </span>
                        <span className={`text-xs font-bold ${
                          isOutcomeSuccess 
                            ? 'text-emerald-400 font-black' 
                            : isPolicyMod
                            ? 'text-amber-400 font-black'
                            : isPolicyStop 
                            ? 'text-red-400 font-black' 
                            : 'text-white'
                        }`}>
                          {entry.action}
                        </span>
                      </div>

                      <span className="text-[9px] text-zinc-500 uppercase font-mono">
                        {entry.actor}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-300 font-sans leading-relaxed">
                      {entry.reasoning}
                    </p>
                  </div>

                  {!isLast && (
                    <div className="flex items-center justify-center py-0.5 text-zinc-600">
                      <ArrowDown className="w-3.5 h-3.5 text-amber-400/80 animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
