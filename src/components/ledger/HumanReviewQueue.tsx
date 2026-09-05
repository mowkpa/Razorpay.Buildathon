'use client';

import React from 'react';
import { 
  ShieldAlert, 
  Check, 
  X, 
  Clock, 
  UserCheck, 
  AlertTriangle, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Building2,
  FileText
} from 'lucide-react';
import { TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface HumanReviewQueueProps {
  records: TransactionRecord[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onSelectTx: (tx: TransactionRecord) => void;
}

export const HumanReviewQueue: React.FC<HumanReviewQueueProps> = ({
  records,
  onApprove,
  onReject,
  onSelectTx,
}) => {
  // Filter for cases requiring human supervisor approval
  const pendingApprovals = records.filter(
    (r) =>
      r.status === 'WAITING_FOR_APPROVAL' ||
      r.status === 'HUMAN_ESCALATED' ||
      (r.requiresHumanApproval && r.approvalStatus === 'PENDING')
  );

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-zinc-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-wide">
                5.5 — Human Approval & Supervisor Review Queue
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold font-mono bg-blue-950 text-blue-400 border border-blue-800/40">
                {pendingApprovals.length} Awaiting Approval
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Strict governance: High-value and high-risk cases blocked by Policy Engine awaiting manual supervisor signoff.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-400">
            Policy Version: v2.4
          </span>
        </div>
      </div>

      {/* Empty State */}
      {pendingApprovals.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-zinc-950/60 border border-zinc-800/60 space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">All Governance Queues Clear</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            No transactions currently blocked for human supervisor review. All eligible autonomous operations are running within policy bounds.
          </p>
        </div>
      ) : (
        /* Queue Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pendingApprovals.map((tx) => {
            const riskTier = tx.policyEvaluation?.riskTier || (tx.amount >= 50000 ? 'HIGH' : 'MEDIUM');

            return (
              <div
                key={tx.id}
                className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between space-y-3 shadow-lg group"
              >
                {/* Card Top */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">{tx.id}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-900 text-zinc-400 border border-zinc-800">
                        {tx.rail}
                      </span>
                    </div>

                    <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                      riskTier === 'HIGH'
                        ? 'bg-red-950 text-red-400 border-red-800/40'
                        : 'bg-amber-950 text-amber-400 border-amber-800/40'
                    }`}>
                      {riskTier} RISK
                    </span>
                  </div>

                  {/* Amount & Customer */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-black text-amber-400 font-mono">
                        ₹{tx.amount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">{tx.customer.name}</div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">
                      {tx.customer.customerType}
                    </span>
                  </div>

                  {/* AI Recommendation */}
                  <div className="p-2.5 rounded-lg bg-zinc-900/70 border border-zinc-800/80 space-y-1 text-xs">
                    <div className="text-[10px] font-mono text-zinc-400 uppercase">
                      AI Recommendation:
                    </div>
                    <div className="font-bold text-white text-[11px]">
                      {tx.recommendedChannel.replace(/_/g, ' ')}
                    </div>
                  </div>

                  {/* Policy Gate Reason */}
                  <div className="p-2.5 rounded-lg bg-red-950/20 border border-red-500/30 space-y-1 text-xs">
                    <div className="text-[10px] font-mono text-red-400 uppercase font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Policy Block Reason:
                    </div>
                    <div className="text-[11px] text-zinc-300">
                      {tx.policyEvaluation?.reason || `Amount exceeds autonomous limit (₹${tx.amount.toLocaleString('en-IN')} > ₹10,000).`}
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons (5.5) */}
                <div className="pt-2 border-t border-zinc-900 flex items-center gap-2">
                  <button
                    onClick={() => {
                      soundFX.playClick();
                      onSelectTx(tx);
                    }}
                    className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white text-xs"
                    title="Inspect Audit Story"
                  >
                    <FileText className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      soundFX.playClick();
                      onReject(tx.id);
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-zinc-900 hover:bg-red-950/40 border border-zinc-800 hover:border-red-500/40 text-zinc-400 hover:text-red-400 text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>

                  <button
                    onClick={() => {
                      soundFX.playSuccessChime();
                      onApprove(tx.id);
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black transition-all flex items-center justify-center gap-1 shadow-md shadow-emerald-500/20"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
