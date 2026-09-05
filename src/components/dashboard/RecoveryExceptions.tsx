'use client';

import React from 'react';
import { AlertTriangle, ShieldAlert, XCircle, ArrowRight, UserCheck, RefreshCw, Ban } from 'lucide-react';

export const RecoveryExceptions: React.FC = () => {
  const exceptions = [
    {
      id: 'TXN-EXC-001',
      amount: '₹18,000',
      status: 'POLICY_BLOCKED',
      statusColor: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
      icon: ShieldAlert,
      reason: 'Above autonomous transaction limit (₹18,000 > ₹10,000)',
      action: 'Gated to Human Review Queue for supervisor sign-off',
      badge: 'Bounded Policy Guardrail',
    },
    {
      id: 'TXN-EXC-002',
      amount: '₹7,499',
      status: 'RECOVERY_FAILED',
      statusColor: 'text-rose-400 border-rose-500/30 bg-rose-950/40',
      icon: XCircle,
      reason: 'Customer did not respond to 2 WhatsApp outreach cycles',
      action: 'Escalated to merchant support desk; cooled down for 7 days',
      badge: 'Cooling Off Window',
    },
    {
      id: 'TXN-EXC-003',
      amount: '₹45,000',
      status: 'FRAUD_BLOCKED',
      statusColor: 'text-red-500 border-red-500/30 bg-red-950/40',
      icon: Ban,
      reason: 'Chargeback velocity alert & active dispute detected',
      action: 'Immediate autonomous kill-switch; zero outreach sent',
      badge: 'Dispute Kill-Switch',
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden border border-zinc-800 space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              9. RECOVERY EXCEPTIONS & BOUNDED ESCALATIONS
            </h3>
            <p className="text-[11px] text-zinc-400">
              Why not recovered? Transparently handling boundary cases, high-risk flags, and human escalations.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
          8% of Pipeline
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {exceptions.map((exc, idx) => {
          const Icon = exc.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-850 flex flex-col justify-between space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black font-mono text-white">
                  {exc.amount}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${exc.statusColor}`}>
                  {exc.status}
                </span>
              </div>

              <div>
                <div className="text-[10px] font-mono text-zinc-500 font-bold uppercase">Reason</div>
                <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug">
                  {exc.reason}
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-850">
                <div className="text-[10px] font-mono text-zinc-500 font-bold uppercase">Action Taken</div>
                <p className="text-[11px] text-amber-400/90 mt-0.5 font-mono">
                  → {exc.action}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
