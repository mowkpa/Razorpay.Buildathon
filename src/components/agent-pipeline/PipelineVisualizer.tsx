'use client';

import React, { useState } from 'react';
import { ArrowRight, Cpu, ShieldCheck, Send, CheckCircle2, Layers, AlertTriangle, Eye, Sparkles, Filter, ShieldAlert, ArrowDown } from 'lucide-react';

export const PipelineVisualizer: React.FC = () => {
  const [activeStage, setActiveStage] = useState<string>('STRATEGIST');

  const architectureStages = [
    {
      id: 'DETECTOR',
      title: 'Revenue Detector',
      subtitle: 'Captures Revenue at Risk',
      color: 'border-blue-500/50 bg-blue-500/10 text-blue-400',
      output: 'Revenue at Risk (₹)',
      details: 'Ingests transaction telemetry and webhooks (payment.failed, subscription.halted, invoice.expired) to identify trapped merchant GMV.',
    },
    {
      id: 'DIAGNOSER',
      title: 'AI Diagnoser',
      subtitle: 'Root Cause & History',
      color: 'border-amber-500/50 bg-amber-500/10 text-amber-400',
      output: 'Failure Context',
      details: 'Analyzes issuer error codes, customer payment history (e.g. 5 successful payments, 2.4-day avg), and classifies failure type.',
    },
    {
      id: 'STRATEGIST',
      title: 'Recovery Strategist',
      subtitle: 'Calculates Best Action',
      color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400',
      output: 'Best Action (Channel + Timing)',
      details: 'Evaluates channel win probabilities (WhatsApp 82%, SMS 63%, Voice 37%), salary cycles, and calculates expected recovery ROI.',
    },
    {
      id: 'POLICY',
      title: 'Policy Engine',
      subtitle: 'Gating (ALLOW / STOP)',
      color: 'border-purple-500/50 bg-purple-500/10 text-purple-400',
      output: 'ALLOW or STOP Branch',
      details: 'Evaluates compliance ceilings (Max 3 touches), quiet hours (21:00-09:00), fraud velocity circuit breakers, and ₹5,000 human approval thresholds.',
    },
    {
      id: 'EXECUTOR',
      title: 'Action Executor',
      subtitle: 'Razorpay API & Webhook',
      color: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400',
      output: 'Settlement & Audit Ledger',
      details: 'Triggers Razorpay Payment Links, executes scheduled UPI Mandate retries, records PTP commitments, and commits immutable audit traces.',
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-4 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-wide">
              5-Stage Bounded Agent Decision Loop
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Transparent deterministic architecture from payment event ingestion to gated policy execution
          </p>
        </div>

        <span className="text-[11px] font-mono px-3 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-emerald-400 self-start md:self-auto">
          Policy: <span className="font-bold">ALLOW / STOP Gating</span>
        </span>
      </div>

      {/* Visual Architectural Node Flow */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
        {architectureStages.map((stage, idx) => {
          const isSelected = activeStage === stage.id;

          return (
            <button
              key={stage.id}
              onClick={() => setActiveStage(stage.id)}
              className={`p-3.5 rounded-xl text-left border transition-all relative ${
                isSelected
                  ? `${stage.color} shadow-lg shadow-amber-500/5 scale-[1.02]`
                  : 'border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900/80 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500">
                  Stage 0{idx + 1}
                </span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                )}
              </div>

              <div className="text-xs font-bold text-white">{stage.title}</div>
              <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{stage.subtitle}</div>

              <div className="mt-2.5 pt-2 border-t border-zinc-800/60 flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                <span>Output:</span>
                <span className="text-zinc-300 truncate">{stage.output}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Branch Inspector for Policy Engine */}
      <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="font-bold text-white flex items-center gap-2">
            <span>{architectureStages.find(s => s.id === activeStage)?.title}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-amber-400">
              Active Inspector
            </span>
          </div>
          <p className="text-zinc-300 text-[11px] leading-relaxed max-w-2xl">
            {architectureStages.find(s => s.id === activeStage)?.details}
          </p>
        </div>

        {/* ALLOW vs STOP Policy Visualizer */}
        <div className="flex items-center gap-2 font-mono text-[11px] self-start md:self-auto">
          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ALLOW &rarr; Executor</span>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-red-950/60 border border-red-800/50 text-red-400 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>STOP &rarr; Shield</span>
          </div>
        </div>
      </div>
    </div>
  );
};
