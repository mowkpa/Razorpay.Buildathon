'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Zap, TrendingUp, AlertCircle, CheckCircle, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { soundFX } from '@/lib/sound-fx';

export const RetryMatrixHeatmap: React.FC = () => {
  const [selectedRule, setSelectedRule] = useState<string>('Rule R-02');

  const rules = [
    { ruleId: 'Rule R-01', failure: 'Insufficient funds', amount: '< ₹2,000', attempt: '1', action: 'Smart Retry (Salary Window)', chance: '91%', tag: 'AUTO' },
    { ruleId: 'Rule R-02', failure: 'Insufficient funds', amount: '≥ ₹5,000', attempt: '1', action: '1-Click Fallback Payment Link', chance: '82%', tag: 'GATED' },
    { ruleId: 'Rule R-03', failure: 'Card declined / token', amount: '< ₹5,000', attempt: '1', action: 'Alternative Payment (UPI Intent)', chance: '88%', tag: 'AUTO' },
    { ruleId: 'Rule R-04', failure: 'Subscription failure', amount: '< ₹3,000', attempt: '2', action: 'Hinglish WhatsApp Assist', chance: '82%', tag: 'AUTO' },
    { ruleId: 'Rule R-05', failure: 'Checkout abandoned', amount: '< ₹5,000', attempt: '1', action: 'Conversational Cart Recovery', chance: '79%', tag: 'AUTO' },
    { ruleId: 'Rule R-06', failure: 'B2B Overdue Invoice', amount: '> ₹50,000', attempt: '3', action: 'PTP & Voice Escalation', chance: '76%', tag: 'GATED' },
    { ruleId: 'Rule R-07', failure: 'Velocity abuse / risk', amount: 'Any', attempt: 'Any', action: '🛑 STOP (Dispute Shield)', chance: '0%', tag: 'SHIELD' },
    { ruleId: 'Rule R-08', failure: 'Max retries reached', amount: 'Any', attempt: '3 / 3', action: '🛑 AUTOMATION BLOCKED', chance: '12%', tag: 'BLOCKED' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col h-full space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Deterministic Rule & Retry Matrix</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-800/30 font-mono">
                Audit Catalog
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">Auditable rule mapping matched against all 1,251 payment events</p>
          </div>
        </div>

        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 font-mono">
          8 Rules Active
        </span>
      </div>

      {/* Rules Table */}
      <div className="flex-1 rounded-xl bg-zinc-950/80 border border-zinc-800/80 overflow-y-auto max-h-[320px]">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-900/90 sticky top-0 border-b border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-wider font-mono">
            <tr>
              <th className="py-2 px-2.5">Rule ID</th>
              <th className="py-2 px-2">Failure</th>
              <th className="py-2 px-2">Amount</th>
              <th className="py-2 px-2">Attempt</th>
              <th className="py-2 px-2">AI Action</th>
              <th className="py-2 px-2 text-right">Chance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900 text-zinc-300 text-[11px]">
            {rules.map((r) => {
              const isSelected = selectedRule === r.ruleId;
              const isStop = r.tag === 'SHIELD' || r.tag === 'BLOCKED';

              return (
                <tr
                  key={r.ruleId}
                  onClick={() => {
                    soundFX.playClick();
                    setSelectedRule(r.ruleId);
                  }}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-amber-500/10 text-white font-medium' : 'hover:bg-zinc-900/50'
                  }`}
                >
                  <td className="py-2 px-2.5 font-mono text-[10px] font-bold text-amber-400">
                    {r.ruleId}
                  </td>
                  <td className="py-2 px-2 text-zinc-300 truncate max-w-[120px]">
                    {r.failure}
                  </td>
                  <td className="py-2 px-2 font-mono text-[10px] text-zinc-400">
                    {r.amount}
                  </td>
                  <td className="py-2 px-2 font-mono text-[10px] text-center text-zinc-400">
                    {r.attempt}
                  </td>
                  <td className={`py-2 px-2 truncate max-w-[160px] ${isStop ? 'text-red-400 font-semibold' : 'text-zinc-200'}`}>
                    {r.action}
                  </td>
                  <td className={`py-2 px-2 text-right font-mono text-[10px] font-bold ${
                    isStop ? 'text-zinc-500' : 'text-emerald-400'
                  }`}>
                    {r.chance}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Rule Footer Callout */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs flex items-center justify-between">
        <span className="text-[11px] text-zinc-400">
          Inspecting: <span className="text-amber-400 font-bold font-mono">{selectedRule}</span>
        </span>
        <span className="text-[10px] text-emerald-400 font-mono">
          ✓ High auditability guarantee for Razorpay compliance
        </span>
      </div>
    </div>
  );
};
