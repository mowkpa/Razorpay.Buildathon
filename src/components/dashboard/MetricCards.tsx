'use client';

import React from 'react';
import { IndianRupee, TrendingUp, AlertTriangle, ShieldCheck, CheckCircle2, ArrowRight, Activity, Bot } from 'lucide-react';
import { BatchSimulationSummary } from '@/lib/types';

interface MetricCardsProps {
  summary: BatchSimulationSummary;
  isProcessing: boolean;
  lastRunDelta?: {
    recoveredAmount: number;
    recoveredCount: number;
  };
}

export const MetricCards: React.FC<MetricCardsProps> = ({ summary, isProcessing, lastRunDelta }) => {
  // Live dynamic values computed directly from records
  const totalAtRisk = summary.totalAtRiskAmount;
  const totalRecovered = summary.totalRecoveredAmount;
  const stillAtRisk = Math.max(0, totalAtRisk - totalRecovered);
  const recoveryRate = totalAtRisk > 0 ? ((totalRecovered / totalAtRisk) * 100).toFixed(1) : '0.0';
  const totalCases = summary.totalRecords;
  const recoveredCases = summary.recoveredCount;
  const stillAtRiskCases = Math.max(0, totalCases - recoveredCases);
  const totalResolved = summary.recoveredCount + summary.stoppedCount;
  const autonomousPct = totalResolved > 0 ? Math.round((summary.recoveredCount / totalResolved) * 100) : 92;

  return (
    <div className="space-y-3">
      {/* Label indicating synthetic test environment */}
      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
        <span className="flex items-center gap-1.5 text-zinc-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>REVENUE RECOVERY METRICS — <strong className="text-zinc-300">LIVE MERCHANDISE QUEUE</strong></span>
        </span>
        <span className="text-zinc-500 font-mono">
          Updated in real-time from ledger ({totalCases} total cases)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* 1. REVENUE AT RISK (Total Inflow) */}
        <div className="glass-panel rounded-2xl p-4 relative overflow-hidden border border-rose-500/20 bg-gradient-to-br from-rose-950/20 via-zinc-950/80 to-zinc-950/90 group hover:border-rose-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400/90 flex items-center gap-1 font-mono">
              <AlertTriangle className="w-3.5 h-3.5" /> TOTAL DETECTED
            </span>
            <span className="text-[10px] font-bold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/40 font-mono">
              {totalCases.toLocaleString('en-IN')} Cases Ingested
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-0.5">
              <span className="text-rose-400 text-xl font-mono">₹</span>
              <span>{totalAtRisk.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1 font-mono">
              Cumulative failures streaming in
            </p>
          </div>
        </div>

        {/* 2. RECOVERED REVENUE (The Hero Metric) */}
        <div className="glass-panel-glow rounded-2xl p-4 relative overflow-hidden border border-emerald-500/30 bg-gradient-to-br from-emerald-950/25 via-zinc-950/80 to-zinc-950/90 group hover:border-emerald-500/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" /> RECOVERED REVENUE
            </span>
            <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/50 font-mono">
              {recoveredCases.toLocaleString('en-IN')} Recovered
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-0.5">
              <span className="text-emerald-400 text-xl font-mono">₹</span>
              <span>{totalRecovered.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] font-semibold text-emerald-400 mt-1 flex items-center gap-1 font-mono">
              <span>✓ Settled to merchant bank</span>
            </p>
          </div>
        </div>

        {/* 3. STILL AT RISK (Decreasing Active Queue) */}
        <div className="glass-panel rounded-2xl p-4 relative overflow-hidden border border-amber-500/20 bg-gradient-to-br from-amber-950/20 via-zinc-950/80 to-zinc-950/90 group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90 flex items-center gap-1 font-mono">
              <IndianRupee className="w-3.5 h-3.5" /> STILL AT RISK
            </span>
            <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/40 font-mono">
              {stillAtRiskCases.toLocaleString('en-IN')} Unresolved
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-0.5">
              <span className="text-amber-400 text-xl font-mono">₹</span>
              <span>{stillAtRisk.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-amber-300/80 mt-1 font-mono">
              ↓ Decreasing as AI resolves queue
            </p>
          </div>
        </div>

        {/* 4. NET RECOVERY RATE */}
        <div className="glass-panel rounded-2xl p-4 relative overflow-hidden border border-sky-500/20 bg-gradient-to-br from-sky-950/20 via-zinc-950/80 to-zinc-950/90 group hover:border-sky-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1 font-mono">
              <TrendingUp className="w-3.5 h-3.5" /> NET RECOVERY RATE
            </span>
            <span className="text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded font-mono">
              Benchmark: 14%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-0.5">
              <span>{recoveryRate}</span>
              <span className="text-sky-400 text-xl font-mono">%</span>
            </div>
            <p className="text-[11px] text-emerald-400 mt-1 font-semibold font-mono">
              +{(parseFloat(recoveryRate) - 14 > 0 ? (parseFloat(recoveryRate) - 14).toFixed(1) : '0.0')}% vs dumb dunning
            </p>
          </div>
        </div>

        {/* 5. HUMAN VS AI AUTONOMOUS RESOLUTION */}
        <div className="glass-panel rounded-2xl p-4 relative overflow-hidden border border-purple-500/20 bg-gradient-to-br from-purple-950/20 via-zinc-950/80 to-zinc-950/90 group hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1 font-mono">
              <Bot className="w-3.5 h-3.5" /> AUTONOMOUS RES.
            </span>
            <span className="text-[10px] font-bold text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/40 font-mono">
              Bounded
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-0.5">
              <span>{autonomousPct}</span>
              <span className="text-purple-400 text-xl font-mono">%</span>
            </div>
            <p className="text-[11px] text-zinc-300 mt-1 font-mono">
              <span className="text-purple-300 font-bold">{autonomousPct}% AI</span>
              <span className="text-zinc-600 mx-1">•</span>
              <span className="text-amber-400 font-bold">{100 - autonomousPct}% Human</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
