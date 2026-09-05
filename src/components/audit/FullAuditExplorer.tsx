'use client';

import React, { useState } from 'react';
import { Search, Terminal, CheckCircle2, ShieldAlert, Clock, ArrowDown, Sparkles, Filter, Download, ExternalLink, ArrowRight, Check, AlertCircle, ShieldCheck, Zap, ShieldX } from 'lucide-react';
import { TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface FullAuditExplorerProps {
  records: TransactionRecord[];
  onSelectTx: (tx: TransactionRecord) => void;
  selectedTx: TransactionRecord | null;
  onApproveTx?: (txId: string) => void;
}

export const FullAuditExplorer: React.FC<FullAuditExplorerProps> = ({
  records,
  onSelectTx,
  selectedTx,
  onApproveTx,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const activeTx = selectedTx || records[0];

  const filteredRecords = records.filter((r) => {
    const matchesFilter =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'RECOVERED'
        ? r.status === 'RECOVERED_SUCCESS'
        : statusFilter === 'RETRYING'
        ? r.status === 'RETRYING_IN_WINDOW'
        : statusFilter === 'PTP'
        ? r.status === 'PTP_PROMISED' || r.status === 'AWAITING_CUSTOMER'
        : statusFilter === 'ESCALATED'
        ? r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED'
        : statusFilter === 'BLOCKED'
        ? r.status === 'GRACEFULLY_STOPPED' || r.status === 'FRAUD_BLOCKED'
        : true;

    const matchesSearch =
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.originalFailureCode.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const isRecovered = activeTx.status === 'RECOVERED_SUCCESS';
  const isStopped = activeTx.status === 'GRACEFULLY_STOPPED' || activeTx.failureCategory === 'FRAUD_OR_SUSPICIOUS_RISK' || activeTx.status === 'FRAUD_BLOCKED';
  const isWaitingApproval = activeTx.status === 'WAITING_FOR_APPROVAL' || activeTx.status === 'HUMAN_ESCALATED' || (activeTx.requiresHumanApproval && activeTx.approvalStatus === 'PENDING');

  const recoveryProb = activeTx.recoveryProbability || activeTx.recoveryChance || 74;
  const decisionConf = activeTx.decisionConfidence || 91;

  const getStatusBadge = (tx: TransactionRecord) => {
    if (tx.status === 'RECOVERED_SUCCESS') {
      return <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">🟢 Recovered</span>;
    }
    if (tx.status === 'GRACEFULLY_STOPPED' || tx.status === 'FRAUD_BLOCKED') {
      return <span className="text-[10px] font-bold text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/40">🔴 Blocked</span>;
    }
    if (tx.status === 'WAITING_FOR_APPROVAL' || tx.status === 'HUMAN_ESCALATED') {
      return <span className="text-[10px] font-bold text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/40">🔵 Escalated</span>;
    }
    if (tx.status === 'RETRYING_IN_WINDOW') {
      return <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">🟡 Retrying</span>;
    }
    return <span className="text-[10px] font-bold text-orange-400 bg-orange-950/60 px-2 py-0.5 rounded border border-orange-800/40">🟠 PTP</span>;
  };

  const auditStory = activeTx.auditTrail && activeTx.auditTrail.length >= 4 ? activeTx.auditTrail : [
    {
      id: `${activeTx.id}_1`,
      timestamp: '14:01:02',
      actor: 'REVENUE_DETECTOR' as const,
      action: 'Event received',
      reasoning: `Payment failure detected: ₹${activeTx.amount.toLocaleString('en-IN')} on ${activeTx.rail} rail (${activeTx.originalFailureCode})`,
    },
    {
      id: `${activeTx.id}_2`,
      timestamp: '14:01:03',
      actor: 'AI_DIAGNOSER' as const,
      action: 'Failure classified',
      reasoning: `Classified as ${activeTx.failureCategory}. Customer has ${activeTx.customer.successfulPaymentsCount || 5} historical payments.`,
    },
    {
      id: `${activeTx.id}_3`,
      timestamp: '14:01:04',
      actor: 'RECOVERY_STRATEGIST' as const,
      action: `AI decision: ${activeTx.recommendedChannel.replace(/_/g, ' ')}`,
      reasoning: `Recovery probability: ${recoveryProb}%, Decision confidence: ${decisionConf}%.`,
    },
    {
      id: `${activeTx.id}_4`,
      timestamp: '14:01:04',
      actor: 'POLICY_ENGINE' as const,
      action: isStopped ? 'Policy check: 🛑 BLOCKED' : isWaitingApproval ? 'Policy check: ❌ BLOCKED (Limit Exceeded)' : 'Policy check: ✅ ALLOWED',
      reasoning: isStopped ? 'Fraud velocity circuit breaker enforced.' : isWaitingApproval ? `Amount ₹${activeTx.amount.toLocaleString('en-IN')} exceeds ₹5,000 autonomous threshold.` : 'Policy check: ✅ ALLOWED. Amount within autonomous recovery limit (< ₹5,000).',
      isGatedByRule: isStopped || isWaitingApproval,
    },
    ...(isRecovered ? [
      {
        id: `${activeTx.id}_5`,
        timestamp: '14:01:05',
        actor: 'ACTION_EXECUTOR' as const,
        action: 'WhatsApp sent',
        reasoning: `Dispatched 1-Click Razorpay UPI recovery link to customer.`,
      },
      {
        id: `${activeTx.id}_6`,
        timestamp: '14:03:40',
        actor: 'RAZORPAY_TEST_API' as const,
        action: 'Customer clicks payment',
        reasoning: `Customer authenticated via UPI PIN on ${activeTx.customer.preferredPaymentMethod || 'UPI'}.`,
      },
      {
        id: `${activeTx.id}_7`,
        timestamp: '14:03:41',
        actor: 'ACTION_EXECUTOR' as const,
        action: `₹${activeTx.amount.toLocaleString('en-IN')} recovered`,
        reasoning: `Payment captured successfully. Settlement committed to merchant ledger.`,
      }
    ] : [])
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-wide">
              Transaction Investigation & Cryptographic Audit Suite
            </h2>
          </div>
          <p className="text-xs text-zinc-300 mt-1 max-w-3xl leading-relaxed">
            Search and investigate the immutable decision trail for every payment event: from initial webhook capture &rarr; AI probabilistic modeling &rarr; policy evaluation &rarr; customer settlement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Single Source of Truth ({records.length} Events)
          </span>
        </div>
      </div>

      {/* Main 2-Column Split: Case Search Directory (5 cols) vs End-to-End Investigation Story (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Transaction Investigation Directory (5 cols) */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <span className="text-xs font-bold text-white">Select Case to Investigate</span>
            <span className="text-[10px] text-zinc-500 font-mono">{filteredRecords.length} cases</span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search TXN-0042, TXN-0075, TXN-1249..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/90 border border-zinc-800 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 font-mono"
            />
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]">
            {['ALL', 'RECOVERED', 'RETRYING', 'PTP', 'ESCALATED', 'BLOCKED'].map((status) => (
              <button
                key={status}
                onClick={() => {
                  soundFX.playClick();
                  setStatusFilter(status);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono text-[10px] whitespace-nowrap transition-all ${
                  statusFilter === status
                    ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/40'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Case List */}
          <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredRecords.map((r) => {
              const isSelected = activeTx.id === r.id;

              return (
                <button
                  key={r.id}
                  onClick={() => {
                    soundFX.playClick();
                    onSelectTx(r);
                  }}
                  className={`w-full p-3 rounded-xl text-left border transition-all ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/5'
                      : 'bg-zinc-900/40 border-zinc-800/80 hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-bold text-white">{r.id}</span>
                    {getStatusBadge(r)}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="truncate max-w-[150px]">{r.customer.name}</span>
                    <span className="font-bold text-amber-400 font-mono">₹{r.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 font-mono mt-1 truncate">
                    {r.originalFailureCode} · {r.rail}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Full Investigation Story with Downward Arrows (7 cols) */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-5">
          {/* Active Case Banner */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-zinc-500 font-mono uppercase font-bold">CASE INVESTIGATION FILE</div>
              <div className="text-xl font-black text-white font-mono mt-0.5">{activeTx.id}</div>
              <div className="text-xs text-zinc-400 mt-1">
                Customer: <span className="text-zinc-200 font-semibold">{activeTx.customer.name}</span> ({activeTx.customer.city}) · {activeTx.customer.preferredPaymentMethod}
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="text-2xl font-black text-white font-mono">
                <span className="text-amber-400 text-base">₹</span>{activeTx.amount.toLocaleString('en-IN')}
              </div>
              <div>{getStatusBadge(activeTx)}</div>
            </div>
          </div>

          {/* Probabilistic Modeling Mini-Bar */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 font-mono uppercase font-bold">Recovery Probability</div>
              <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">{recoveryProb}%</div>
              <div className="text-[9px] text-zinc-500 mt-0.5">How likely payment is to be recovered</div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 font-mono uppercase font-bold">Decision Confidence</div>
              <div className="text-lg font-black text-amber-400 font-mono mt-0.5">{decisionConf}%</div>
              <div className="text-[9px] text-zinc-500 mt-0.5">Confidence that selected strategy is optimal</div>
            </div>
          </div>

          {/* Chronological Investigation Story */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-zinc-400 uppercase font-mono tracking-wider pb-1 border-b border-zinc-900 flex items-center justify-between">
              <span>END-TO-END RECOVERY TIMELINE</span>
              <span className="text-amber-400 text-[10px]">Rule Matched: {activeTx.ruleMatched}</span>
            </div>

            <div className="space-y-1.5 pt-2 font-mono">
              {auditStory.map((step, idx) => {
                const isLast = idx === auditStory.length - 1;
                const isSuccess = step.action.includes('recovered') || step.action.includes('clicks payment');
                const isStop = step.action.includes('BLOCKED');
                const isGated = step.action.includes('APPROVAL');

                return (
                  <div key={step.id || idx} className="space-y-1.5">
                    {/* Step Card */}
                    <div className={`p-3.5 rounded-xl border transition-all ${
                      isSuccess
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300 shadow-md shadow-emerald-500/5'
                        : isStop
                        ? 'bg-red-950/30 border-red-500/50 text-red-300'
                        : isGated
                        ? 'bg-blue-950/30 border-blue-500/50 text-blue-300'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-200'
                    }`}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-zinc-400 font-bold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                            {step.timestamp}
                          </span>
                          <span className={`text-xs font-bold ${
                            isSuccess 
                              ? 'text-emerald-400 font-black' 
                              : isStop 
                              ? 'text-red-400 font-black' 
                              : 'text-white'
                          }`}>
                            {step.action}
                          </span>
                        </div>

                        <span className="text-[10px] text-zinc-500 uppercase font-mono">
                          {step.actor}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 font-sans leading-relaxed mt-1">
                        {step.reasoning}
                      </p>
                    </div>

                    {/* Downward Arrow (↓) */}
                    {!isLast && (
                      <div className="flex items-center justify-center py-0.5">
                        <ArrowDown className="w-4 h-4 text-amber-400/80 animate-pulse" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Approval Bar if Gated */}
          {isWaitingApproval && onApproveTx && (
            <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-800/50 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">Supervisor Approval Required</div>
                <div className="text-[11px] text-zinc-400">Transaction exceeds automated execution policy limit (₹75,000 &gt; ₹5,000 limit)</div>
              </div>

              <button
                onClick={() => {
                  soundFX.playSuccessChime();
                  onApproveTx(activeTx.id);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-400 hover:from-blue-400 hover:to-blue-300 text-zinc-950 font-bold text-xs shadow-md transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve Action</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
