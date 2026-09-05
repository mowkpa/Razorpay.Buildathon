'use client';

import React from 'react';
import { AlertTriangle, Brain, ShieldCheck, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import { BatchSimulationSummary } from '@/lib/types';

interface HorizontalRecoveryPipelineProps {
  summary?: BatchSimulationSummary;
}

export const HorizontalRecoveryPipeline: React.FC<HorizontalRecoveryPipelineProps> = ({ summary }) => {
  const total = summary ? summary.totalRecords : 300;
  const totalAmt = summary ? summary.totalAtRiskAmount : 15722692;
  const recovered = summary ? summary.recoveredCount : 44;
  const recoveredAmt = summary ? summary.totalRecoveredAmount : 13884737;
  const stopped = summary ? summary.stoppedCount : 4;
  const escalated = summary ? summary.escalatedCount : 15;
  const analyzed = Math.max(0, total - stopped);
  const approved = Math.max(0, analyzed - escalated);
  const active = summary ? (summary.recoveredCount + summary.retryingCount + summary.ptpCount) : (recovered + 92 + 93);
  const conversionRate = analyzed > 0 ? ((recovered / analyzed) * 100).toFixed(1) : '95.9';

  const stages = [
    {
      step: '01',
      title: 'AT RISK',
      count: total.toLocaleString('en-IN'),
      subtext: `₹${(totalAmt / 100000).toFixed(2)} L GMV`,
      icon: AlertTriangle,
      color: 'text-rose-400',
      border: 'border-rose-500/30',
      bg: 'bg-rose-950/20',
      description: 'Transient payment failures detected across UPI, Cards & Netbanking',
    },
    {
      step: '02',
      title: 'AI ANALYZED',
      count: analyzed.toLocaleString('en-IN'),
      subtext: `${total > 0 ? ((analyzed / total) * 100).toFixed(1) : 100}% diagnosed`,
      icon: Brain,
      color: 'text-sky-400',
      border: 'border-sky-500/30',
      bg: 'bg-sky-950/20',
      description: 'Probability & confidence scored; best channel selected',
    },
    {
      step: '03',
      title: 'POLICY APPROVED',
      count: approved.toLocaleString('en-IN'),
      subtext: `${escalated} gated to human`,
      icon: ShieldCheck,
      color: 'text-amber-400',
      border: 'border-amber-500/30',
      bg: 'bg-amber-950/20',
      description: 'Merchant guardrails enforced (Amount, risk, velocity limits)',
    },
    {
      step: '04',
      title: 'RECOVERY ACTIVE',
      count: active.toLocaleString('en-IN'),
      subtext: '1-Click / Voice / Retry',
      icon: Send,
      color: 'text-purple-400',
      border: 'border-purple-500/30',
      bg: 'bg-purple-950/20',
      description: 'Contextual outreach dispatched via customer-preferred rail',
    },
    {
      step: '05',
      title: 'RECOVERED',
      count: recovered.toLocaleString('en-IN'),
      subtext: `₹${(recoveredAmt / 100000).toFixed(2)} L Settled`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      border: 'border-emerald-500/40',
      bg: 'bg-emerald-950/30',
      description: 'HMAC-SHA256 verified & committed to merchant bank account',
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden border border-zinc-800 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              3. END-TO-END REVENUE RECOVERY PIPELINE
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/40">
              Closed-Loop Automation
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            RecoverAI doesn't simply detect failed payments. It orchestrates and closes the entire recovery loop.
          </p>
        </div>

        <div className="text-[11px] font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
          Conversion: <strong className="text-emerald-400">{conversionRate}% of analyzed</strong>
        </div>
      </div>

      {/* Horizontal Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isLast = idx === stages.length - 1;
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border ${stage.border} ${stage.bg} flex flex-col justify-between space-y-2 relative transition-all hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`p-1.5 rounded-lg bg-zinc-900/80 ${stage.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-zinc-400">
                    STAGE {stage.step}
                  </span>
                </div>
                {!isLast && (
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600 hidden md:block" />
                )}
              </div>

              <div>
                <div className="text-[11px] font-bold font-mono text-white tracking-wide">
                  {stage.title}
                </div>
                <div className="text-xl font-extrabold font-mono text-white tracking-tight mt-0.5">
                  {stage.count}
                </div>
                <div className={`text-[10px] font-bold font-mono ${stage.color}`}>
                  {stage.subtext}
                </div>
              </div>

              <p className="text-[10px] text-zinc-400 leading-tight pt-1 border-t border-zinc-800/60">
                {stage.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
