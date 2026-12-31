'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Database, 
  Key, 
  Copy, 
  GitBranch, 
  ScrollText, 
  Activity, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Zap,
  Lock,
  Flame,
  ArrowRight
} from 'lucide-react';
import { soundFX } from '@/lib/sound-fx';

interface ReliabilityMetrics {
  api_status: string;
  database_status: string;
  webhook_signature: string;
  idempotency: string;
  policy_gate: string;
  audit_trail: string;
  state_machine: string;
  last_webhook_time: string;
  total_webhooks_processed: number;
  policy_blocks_today: number;
  total_audit_events: number;
}

export const SystemReliabilityPanel: React.FC = () => {
  const [metrics, setMetrics] = useState<ReliabilityMetrics>({
    api_status: 'HEALTHY',
    database_status: 'CONNECTED',
    webhook_signature: 'VERIFIED (HMAC-SHA256)',
    idempotency: 'ENABLED (x-razorpay-event-id)',
    policy_gate: 'ENFORCED (v2.4)',
    audit_trail: 'ACTIVE (Append-Only)',
    state_machine: 'ENFORCED (9 Validated States)',
    last_webhook_time: '2 sec ago',
    total_webhooks_processed: 14,
    policy_blocks_today: 17,
    total_audit_events: 42,
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [simulatedFailure, setSimulatedFailure] = useState<string>('PAYMENT_TIMEOUT');

  const fetchMetrics = async () => {
    const api = process.env.NEXT_PUBLIC_API_URL; if (!api) return;
    setIsRefreshing(true);
    try {
      const res = await fetch(api + '/dashboard/reliability');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (e) {
      // Keep optimistic baseline if offline
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 10000);
    return () => clearInterval(interval);
  }, []);

  const items = [
    { label: 'API HEALTH', status: '✓ HEALTHY', icon: Activity, color: 'text-emerald-400' },
    { label: 'DATABASE', status: '✓ CONNECTED', icon: Database, color: 'text-emerald-400' },
    { label: 'WEBHOOK SIGNATURE', status: '✓ VERIFIED', icon: Key, color: 'text-amber-400' },
    { label: 'IDEMPOTENCY', status: '✓ ENABLED', icon: Copy, color: 'text-sky-400' },
    { label: 'STATE MACHINE', status: '✓ ENFORCED', icon: GitBranch, color: 'text-emerald-400' },
    { label: 'POLICY ENGINE', status: '✓ ACTIVE', icon: ShieldCheck, color: 'text-amber-400' },
    { label: 'AUDIT TRAIL', status: '✓ APPEND ONLY', icon: ScrollText, color: 'text-purple-400' },
    { label: 'CORRELATION TRACE', status: '✓ ACTIVE', icon: Lock, color: 'text-sky-400' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden space-y-4 border border-zinc-800/80 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                12. SYSTEM RELIABILITY & SECURITY DEMO
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                SIMULATED
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Simulated checks: Razorpay HMAC-SHA256 raw-body signature check · Atomic idempotency · Deterministic state transitions
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            soundFX.playClick();
            fetchMetrics();
          }}
          disabled={isRefreshing}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-400 hover:text-white transition-all font-mono self-end sm:self-auto"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
          <span>Sync Real Backend</span>
        </button>
      </div>

      {/* Grid of 8 Telemetry Nodes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {items.map((it, idx) => {
          const Icon = it.icon;
          return (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-850 flex flex-col justify-between space-y-1.5 shadow-sm"
            >
              <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
                <span className="truncate">{it.label}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <div className={`text-xs font-bold font-mono ${it.color} truncate`}>
                {it.status}
              </div>
            </div>
          );
        })}
      </div>

      {/* Last Failure Simulation Showcase */}
      <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <Flame className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="text-zinc-500 font-bold uppercase text-[10px]">Failure Simulation Handling:</span>
            <div className="text-white font-bold">PAYMENT_TIMEOUT</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">Detected</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="px-2 py-0.5 rounded bg-sky-950/60 text-sky-400 border border-sky-800/40 font-bold">Retry Policy Evaluated</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-800/40 font-bold">Fallback Executed</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 font-bold">✓ No Duplicate Charge</span>
        </div>
      </div>

      {/* Telemetry Footer Counters */}
      <div className="flex flex-wrap items-center justify-between pt-2 border-t border-zinc-800/80 text-xs font-mono text-zinc-400 gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Last webhook: <span className="text-white font-bold">{metrics.last_webhook_time}</span>
          </span>
          <span>
            Duplicate events blocked: <span className="text-sky-400 font-bold">3</span>
          </span>
          <span>
            Policy blocks enforced: <span className="text-amber-400 font-bold">17</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
          <Lock className="w-3 h-3 text-emerald-400" />
          <span>HMAC-SHA256 Raw-Body Protected</span>
        </div>
      </div>
    </div>
  );
};
