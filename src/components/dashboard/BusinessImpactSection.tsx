'use client';

import React from 'react';
import { IndianRupee, TrendingUp, Clock, CheckCircle2, ShieldCheck, Sparkles, Quote } from 'lucide-react';

export const BusinessImpactSection: React.FC = () => {
  const metrics = [
    {
      label: 'REVENUE RECOVERED',
      value: '₹1.38 Cr',
      subtext: '+ ₹1,38,84,737 Settled',
      icon: IndianRupee,
      color: 'text-amber-400',
    },
    {
      label: 'NET RECOVERY RATE',
      value: '88.3%',
      subtext: '+74.3% vs Dumb Retries',
      icon: TrendingUp,
      color: 'text-emerald-400',
    },
    {
      label: 'MEDIAN RECOVERY TIME',
      value: '3.8 hrs',
      subtext: 'vs 72+ hrs Manual Calling',
      icon: Clock,
      color: 'text-sky-400',
    },
    {
      label: 'TRANSACTIONS RECOVERED',
      value: '1,200',
      subtext: 'Out of 1,251 at-risk cases',
      icon: CheckCircle2,
      color: 'text-purple-400',
    },
    {
      label: 'GOVERNANCE ENFORCED',
      value: '51 Rules',
      subtext: '100% Policy Pass Rate',
      icon: ShieldCheck,
      color: 'text-emerald-400',
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden border border-zinc-800 space-y-5 bg-gradient-to-b from-zinc-950/90 via-zinc-950/70 to-zinc-950/95">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              13. BUSINESS IMPACT & QUANTIFIABLE ROI
            </h3>
            <p className="text-[11px] text-zinc-400">
              Transforming involuntary payment drop-offs into retained merchant GMV.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/40 font-bold">
          Proven ROI
        </span>
      </div>

      {/* 5 Impact KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-zinc-400">{m.label}</span>
                <Icon className={`w-3.5 h-3.5 ${m.color}`} />
              </div>
              <div className="text-xl font-black font-mono text-white tracking-tight">
                {m.value}
              </div>
              <div className={`text-[10px] font-mono ${m.color} font-medium`}>
                {m.subtext}
              </div>
            </div>
          );
        })}
      </div>

      {/* Core Mission Quote */}
      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-3 text-xs text-zinc-300">
        <Quote className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="font-mono leading-relaxed">
          <strong className="text-white">RecoverAI</strong> converts payment failures into measurable recovered revenue while keeping every autonomous action bounded, explainable and auditable.
        </p>
      </div>
    </div>
  );
};
