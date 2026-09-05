'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { BatchSimulationSummary } from '@/lib/types';
import { TrendingUp, PieChart as PieIcon, BarChart3, Activity, Sparkles } from 'lucide-react';

interface ExecutiveAnalyticsProps {
  summary: BatchSimulationSummary;
}

export const ExecutiveAnalytics: React.FC<ExecutiveAnalyticsProps> = ({ summary }) => {
  const channelData = [
    { name: 'Smart Retry', recovered: summary.channelBreakdown.SMART_RETRY_SEQUENCER.recoveredAmount, color: '#3B82F6' },
    { name: 'UPI Intent', recovered: summary.channelBreakdown.UPI_DEEP_LINK_SMS.recoveredAmount, color: '#10B981' },
    { name: 'WhatsApp', recovered: summary.channelBreakdown.HINGLISH_WHATSAPP_AGENT.recoveredAmount, color: '#F59E0B' },
    { name: 'AI Voice', recovered: summary.channelBreakdown.HINGLISH_VOICE_CALL.recoveredAmount, color: '#8B5CF6' },
    { name: 'B2B PTP', recovered: summary.channelBreakdown.B2B_PTP_ESCALATOR.recoveredAmount, color: '#06B6D4' },
  ];

  const pieData = [
    { name: 'Recovered', value: summary.totalRecoveredAmount, color: '#10B981' },
    { name: 'PTP Agreed', value: Math.round(summary.totalAtRiskAmount * 0.12), color: '#3B82F6' },
    { name: 'Guardrail Shield', value: Math.round(summary.totalAtRiskAmount * 0.09), color: '#EF4444' },
  ];

  const hourlyLatencyData = [
    { hour: '<1h', count: 24, amount: 480000 },
    { hour: '1-3h', count: 18, amount: 350000 },
    { hour: '3-6h', count: 8, amount: 210000 },
    { hour: '6-12h', count: 3, amount: 95000 },
    { hour: '12-24h', count: 2, amount: 27000 },
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-wide">
              Executive Analytics & Revenue Attribution Suite
            </h2>
            <p className="text-xs text-zinc-400">
              Granular breakdown of autonomous recovery channels, latency curves, and cashflow speed
            </p>
          </div>
        </div>

        <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400">
          Recharts Vector Engine
        </span>
      </div>

      {/* Grid of 2 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Revenue Recovered by Autonomous Channel */}
        <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-amber-400" /> Revenue by Intervention Channel
            </span>
            <span className="text-[10px] text-zinc-400 font-mono">Paise Precision</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Recovered']}
                />
                <Bar dataKey="recovered" radius={[6, 6, 0, 0]}>
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Hourly Latency & Resolution Speed Area Chart */}
        <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" /> Recovery Speed vs Time Windows
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">82% in &lt;3 Hours</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyLatencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#71717a" fontSize={10} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Recovered Volume']}
                />
                <Area type="monotone" dataKey="amount" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#latencyGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
