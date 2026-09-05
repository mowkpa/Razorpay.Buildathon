'use client';

import React, { useState } from 'react';
import { Play, CheckCircle2, ShieldAlert, Clock, Search, Download, Sparkles, RefreshCw, Layers, Check, AlertCircle, ArrowRight } from 'lucide-react';
import { TransactionRecord, RecoveryStatus } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface BatchRunnerConsoleProps {
  records: TransactionRecord[];
  onRunBatch: () => void;
  isProcessing: boolean;
  onSelectTx: (tx: TransactionRecord) => void;
  selectedTx: TransactionRecord | null;
  onApproveTx?: (txId: string) => void;
}

export const BatchRunnerConsole: React.FC<BatchRunnerConsoleProps> = ({
  records,
  onRunBatch,
  isProcessing,
  onSelectTx,
  selectedTx,
  onApproveTx,
}) => {
  const [filter, setFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredRecords = records.filter((r) => {
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'RECOVERED'
        ? r.status === 'RECOVERED_SUCCESS'
        : filter === 'RETRYING'
        ? r.status === 'RETRYING_IN_WINDOW'
        : filter === 'PTP'
        ? r.status === 'PTP_PROMISED' || r.status === 'AWAITING_CUSTOMER'
        : filter === 'ESCALATED'
        ? r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED'
        : filter === 'BLOCKED'
        ? r.status === 'GRACEFULLY_STOPPED' || r.status === 'FRAUD_BLOCKED'
        : true;

    const matchesSearch =
      r.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.originalFailureCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.ruleMatched.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (tx: TransactionRecord) => {
    switch (tx.status) {
      case 'RECOVERED_SUCCESS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950/60 border border-emerald-700/50 text-emerald-400">
            <CheckCircle2 className="w-3 h-3" /> 🟢 Recovered
          </span>
        );
      case 'RETRYING_IN_WINDOW':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950/60 border border-amber-700/50 text-amber-400">
            <Clock className="w-3 h-3 animate-pulse" /> 🟡 Retrying
          </span>
        );
      case 'PTP_PROMISED':
      case 'AWAITING_CUSTOMER':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-950/60 border border-orange-700/50 text-orange-400">
            <Clock className="w-3 h-3" /> 🟠 Awaiting / PTP
          </span>
        );
      case 'WAITING_FOR_APPROVAL':
      case 'HUMAN_ESCALATED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950/60 border border-blue-700/50 text-blue-400">
            <AlertCircle className="w-3 h-3 animate-pulse" /> 🔵 Escalated
          </span>
        );
      case 'GRACEFULLY_STOPPED':
      case 'FRAUD_BLOCKED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-950/60 border border-red-700/50 text-red-400">
            <ShieldAlert className="w-3 h-3" /> 🔴 Blocked
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 border border-zinc-700 text-zinc-400">
            ⚪ Failed (Initial)
          </span>
        );
    }
  };

  const exportAuditJSON = () => {
    soundFX.playClick();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mapple_live_recovery_queue_audit_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const recoveredCount = records.filter(r => r.status === 'RECOVERED_SUCCESS').length;
  const retryingCount = records.filter(r => r.status === 'RETRYING_IN_WINDOW').length;
  const ptpCount = records.filter(r => r.status === 'PTP_PROMISED' || r.status === 'AWAITING_CUSTOMER').length;
  const escalatedCount = records.filter(r => r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED').length;
  const blockedCount = records.filter(r => r.status === 'GRACEFULLY_STOPPED' || r.status === 'FRAUD_BLOCKED').length;

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-4">
      {/* Header & Exact User Narrative */}
      <div className="pb-4 border-b border-zinc-800/80 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-wide">
                Live Recovery Queue ({records.length} Active Events)
              </h2>
            </div>
            <p className="text-xs text-zinc-300 mt-1 leading-relaxed max-w-3xl">
              Multi-branch decision tree: Case &rarr; AI Diagnosis &rarr; Strategy &rarr; Policy &rarr; <span className="text-emerald-400 font-semibold">Recovered</span> / <span className="text-amber-400 font-semibold">Retry</span> / <span className="text-orange-400 font-semibold">PTP</span> / <span className="text-blue-400 font-semibold">Escalated</span> / <span className="text-red-400 font-semibold">Blocked</span>.
            </p>
            <p className="text-[11px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
              <span>⚡ Paced live execution: Max 7% cases resolved per touch · 10:4 inflow queue management.</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={exportAuditJSON}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-white text-xs font-medium transition-all"
              title="Download JSON Audit Report"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Queue</span>
            </button>

            <button
              onClick={onRunBatch}
              disabled={isProcessing}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg whitespace-nowrap shrink-0 min-w-fit transition-all ${
                isProcessing
                  ? 'bg-amber-600 text-zinc-950 cursor-not-allowed opacity-80'
                  : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-zinc-950 shadow-amber-500/20 hover:scale-[1.02]'
              }`}
            >
              <Play className={`w-4 h-4 fill-current ${isProcessing ? 'animate-spin' : ''}`} />
              <span className="whitespace-nowrap">{isProcessing ? 'Processing Queue...' : 'Run Live Recovery Queue'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar with 6 Branches */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: `All (${records.length})` },
            { id: 'RECOVERED', label: `🟢 Recovered (${recoveredCount})` },
            { id: 'RETRYING', label: `🟡 Retrying (${retryingCount})` },
            { id: 'PTP', label: `🟠 PTP (${ptpCount})` },
            { id: 'ESCALATED', label: `🔵 Escalated (${escalatedCount})` },
            { id: 'BLOCKED', label: `🔴 Blocked (${blockedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundFX.playClick();
                setFilter(tab.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                filter === tab.id
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold'
                  : 'bg-zinc-900/60 text-zinc-400 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search TXN, Rule, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/90 overflow-hidden shadow-inner max-h-[420px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-900/90 sticky top-0 z-10 border-b border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-wider font-mono">
            <tr>
              <th className="py-2.5 px-3">Transaction</th>
              <th className="py-2.5 px-3">Rule</th>
              <th className="py-2.5 px-3">Customer</th>
              <th className="py-2.5 px-3">Amount</th>
              <th className="py-2.5 px-3">Failure Reason</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900/80 text-zinc-300">
            {filteredRecords.map((tx) => {
              const isSelected = selectedTx?.id === tx.id;

              return (
                <tr
                  key={tx.id}
                  onClick={() => onSelectTx(tx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-amber-500/10 border-l-2 border-amber-400' : 'hover:bg-zinc-900/40'
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-white">
                    {tx.id}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[10px] text-amber-400">
                    {tx.ruleMatched}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-white">{tx.customer.name}</div>
                    <div className="text-[10px] text-zinc-500">{tx.customer.city} · {tx.rail}</div>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-white">
                    ₹{tx.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-mono text-[10px] text-zinc-300 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 truncate block max-w-[140px]">
                      {tx.originalFailureCode}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {getStatusBadge(tx)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTx(tx);
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-medium underline"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-[10px] text-zinc-500 font-mono text-center pt-1">
        Showing all active cases in Live Recovery Queue. Click any row to inspect complete AI Decision Trace.
      </div>
    </div>
  );
};
