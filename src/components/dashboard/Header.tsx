'use client';

import React from 'react';
import { ShieldCheck, Zap, Activity, ExternalLink, Settings, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
  isProcessing: boolean;
  activeNav: string;
  onSelectNav: (nav: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, isProcessing, activeNav, onSelectNav }) => {
  const navItems = [
    { id: 'OVERVIEW', label: 'Overview' },
    { id: 'TRANSACTIONS', label: 'Transactions' },
    { id: 'RECOVERY', label: 'Recovery' },
    { id: 'AUDIT', label: 'Audit' },
    { id: 'RELIABILITY', label: 'Reliability' },
  ];

  return (
    <header className="relative z-20 border-b border-zinc-800/80 bg-background/95 backdrop-blur-md px-6 py-4">
      {/* 10. Demo / Test Mode Indicator Banner */}
      <div className="max-w-7xl mx-auto mb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-1.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs font-mono">
          <div className="flex items-center gap-2 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="font-bold">● DEMO / TEST MODE</span>
            <span className="text-zinc-400 hidden sm:inline">—</span>
            <span className="text-zinc-300 hidden sm:inline">Synthetic transaction environment · No real customer funds are moved</span>
          </div>
          <span className="text-[11px] text-amber-400/80 bg-amber-900/40 px-2 py-0.5 rounded border border-amber-700/40">
            Razorpay Buildathon Track 03: AI Revenue Recovery
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* 1. Brand, Project Name & Immediate Story */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative mt-1 sm:mt-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-transparent border border-amber-500/30 flex items-center justify-center shadow-lg shadow-amber-500/10">
              <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                RecoverAI <span className="text-zinc-500 font-normal">—</span> <span className="text-gold-gradient font-bold">Autonomous Revenue Recovery</span>
              </h1>
              <div className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700/60 text-[11px] font-mono text-amber-400 flex items-center gap-1 font-semibold">
                Detect <span className="text-zinc-500">→</span> Decide <span className="text-zinc-500">→</span> Recover <span className="text-zinc-500">→</span> Verify
              </div>
            </div>
            <p className="text-xs text-zinc-400 mt-1 font-medium max-w-2xl leading-relaxed">
              AI-powered recovery orchestration for failed payments, checkout drop-offs and overdue receivables.
            </p>
          </div>
        </div>

        {/* Status Indicators & Guardrails Modal Trigger */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Live Agent Status */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-xs font-mono">
            <Activity className={`w-3.5 h-3.5 ${isProcessing ? 'text-amber-400 animate-spin' : 'text-emerald-400'}`} />
            <span className="text-zinc-400">Agent:</span>
            <span className={`font-semibold ${isProcessing ? 'text-amber-400' : 'text-emerald-400'}`}>
              {isProcessing ? 'Recovering...' : 'Active'}
            </span>
          </div>

          {/* Guardrails Config Button */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-white text-xs font-medium transition-all shadow-sm"
          >
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
            <span>Guardrails</span>
          </button>
        </div>
      </div>

      {/* 11. Simplified Top Navigation: Overview | Transactions | Recovery | Audit | Reliability */}
      <div className="max-w-7xl mx-auto mt-4 pt-3 border-t border-zinc-850 flex items-center gap-2 overflow-x-auto">
        {navItems.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onSelectNav(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 font-mono ${
              activeNav === tab.id
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/5'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </header>
  );
};
