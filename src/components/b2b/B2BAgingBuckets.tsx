'use client';

import React, { useState } from 'react';
import { Building2, Calendar, FileText, Download, CheckCircle2, Clock, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react';
import { TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface B2BAgingBucketsProps {
  records: TransactionRecord[];
}

export const B2BAgingBuckets: React.FC<B2BAgingBucketsProps> = ({ records }) => {
  const [selectedBucket, setSelectedBucket] = useState<string>('16-30');
  const [isNoticeGenerated, setIsNoticeGenerated] = useState<boolean>(false);

  const b2bRecords = records.filter(r => r.customer.customerType === 'B2B_ENTERPRISE');

  const buckets = [
    { id: '0-15', label: '0 - 15 Days', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20', count: 4, amount: 260000, strategy: 'Polite WhatsApp Link' },
    { id: '16-30', label: '16 - 30 Days', color: 'border-amber-500/40 text-amber-400 bg-amber-950/20', count: 5, amount: 485000, strategy: 'AI Voice PTP Confirmation' },
    { id: '31-60', label: '31 - 60 Days', color: 'border-orange-500/40 text-orange-400 bg-orange-950/20', count: 2, amount: 320000, strategy: 'Finance Director Escalation' },
    { id: '60+', label: '60+ Days (Critical)', color: 'border-red-500/40 text-red-400 bg-red-950/20', count: 1, amount: 185000, strategy: 'Automated Demand Notice' },
  ];

  const handleGenerateNotice = () => {
    soundFX.playSuccessChime();
    setIsNoticeGenerated(true);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-wide">
              B2B Enterprise Accounts Receivable Aging Buckets
            </h2>
            <p className="text-xs text-zinc-400">
              Automated escalation tiers, Promise-to-Pay tracking, and demand notice generation
            </p>
          </div>
        </div>

        <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-purple-400">
          Enterprise Rail
        </span>
      </div>

      {/* 4 Buckets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {buckets.map((b) => {
          const isSelected = selectedBucket === b.id;
          return (
            <button
              key={b.id}
              onClick={() => {
                setSelectedBucket(b.id);
                soundFX.playClick();
              }}
              className={`p-4 rounded-xl text-left border transition-all ${
                isSelected
                  ? `${b.color} shadow-lg scale-[1.02]`
                  : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs">{b.label}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400">
                  {b.count} Invoices
                </span>
              </div>
              <div className="text-lg font-extrabold text-white mt-2">
                ₹{b.amount.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-zinc-400 mt-1 truncate">
                Strategy: {b.strategy}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action Strip: Generate Demand Notice */}
      <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-white flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Automated Legal Demand Notice & Settlement Protocol</span>
          </div>
          <p className="text-[11px] text-zinc-400">
            Generates a standard Section 138 compliant demand notice with embedded Razorpay RTGS corporate payout link.
          </p>
        </div>

        <button
          onClick={handleGenerateNotice}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition-all self-end sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isNoticeGenerated ? 'Draft Ready (Download)' : 'Generate Notice Draft'}</span>
        </button>
      </div>

      {/* Notice Preview Modal / Drawer if generated */}
      {isNoticeGenerated && (
        <div className="p-4 rounded-xl bg-zinc-900/90 border border-purple-500/30 text-xs font-mono space-y-2">
          <div className="flex items-center justify-between text-purple-400 font-bold text-[11px] border-b border-zinc-800 pb-2">
            <span>OFFICIAL DEMAND NOTICE DRAFT (PREVIEW)</span>
            <span className="text-zinc-500">REF: MAPPLE-B2B-2026-INV88</span>
          </div>
          <p className="text-zinc-300 text-[11px] leading-relaxed">
            TO: Apex Logistics Pvt Ltd (Accounts Payable Dept)<br />
            RE: Outstanding Payment for Invoice #inv_Alpha901 (Amount: ₹1,85,000 INR)<br />
            Please note that the payment terms have lapsed by 18 days. You are requested to settle via Razorpay Corporate Rails (https://rzp.io/i/inv_Alpha901) or log a binding Promise-To-Pay (PTP) within 48 hours.
          </p>
        </div>
      )}
    </div>
  );
};
