'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, CheckCheck, Smartphone, Sparkles, IndianRupee, ArrowRight, RefreshCw, Layers, CheckCircle2, ShieldCheck, Clock, AlertTriangle, XCircle } from 'lucide-react';
import { TransactionRecord, CustomerIntent } from '@/lib/types';
import { RazorpayCheckoutModal } from './RazorpayCheckoutModal';
import { recoveryOrchestrator } from '@/lib/recovery-engine';
import { soundFX } from '@/lib/sound-fx';

interface WhatsAppSimulatorProps {
  selectedTx?: TransactionRecord | null;
  onUpdateTransaction?: (tx: TransactionRecord) => void;
}

export const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({ selectedTx, onUpdateTransaction }) => {
  const customerName = selectedTx?.customer.name || 'Rahul Sharma';
  const amount = selectedTx?.amount || 4999;
  const failureReason = selectedTx?.originalFailureDescription || 'INSUFFICIENT_FUNDS';

  const [chatState, setChatState] = useState<'INITIAL' | 'PAID_VERIFYING' | 'PAID_CONFIRMED' | 'PAID_UNVERIFIED' | 'PTP_ACTIVE' | 'UNABLE_ESCALATED'>('INITIAL');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const channelScores = selectedTx?.channelScores || {
    whatsapp: 82,
    sms: 63,
    email: 48,
    voice: 37,
    selectedReason: 'AI selected WhatsApp because customer historically responded to payment reminders within 2 hours.'
  };

  const handleCustomerAction = async (actionType: 'PAID' | 'PTP' | 'UNABLE' | 'UNVERIFIED_PAID') => {
    soundFX.playClick();

    if (!selectedTx) return;

    if (actionType === 'PAID') {
      setChatState('PAID_VERIFYING');
      setIsVerifying(true);

      const updated = await recoveryOrchestrator.handleCustomerResponse(selectedTx, 'Done, I paid using GPay.', false);
      setIsVerifying(false);
      setChatState('PAID_CONFIRMED');
      soundFX.playSuccessChime();
      if (onUpdateTransaction) onUpdateTransaction(updated);
    } else if (actionType === 'UNVERIFIED_PAID') {
      setChatState('PAID_VERIFYING');
      setIsVerifying(true);

      // Test 6: Customer says paid, but payment doesn't exist
      const updated = await recoveryOrchestrator.handleCustomerResponse(selectedTx, 'I paid using GPay.', true);
      setIsVerifying(false);
      setChatState('PAID_UNVERIFIED');
      soundFX.playClick();
      if (onUpdateTransaction) onUpdateTransaction(updated);
    } else if (actionType === 'PTP') {
      setChatState('PTP_ACTIVE');
      const updated = await recoveryOrchestrator.handleCustomerResponse(selectedTx, "I'll pay on Friday.", false);
      soundFX.playClick();
      if (onUpdateTransaction) onUpdateTransaction(updated);
    } else if (actionType === 'UNABLE') {
      setChatState('UNABLE_ESCALATED');
      const updated = await recoveryOrchestrator.handleCustomerResponse(selectedTx, "I can't make the payment right now.", false);
      soundFX.playClick();
      if (onUpdateTransaction) onUpdateTransaction(updated);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col h-full space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white">9.3 — WhatsApp Customer Recovery Engine</h3>
            <p className="text-[11px] text-zinc-400">Interactive Intent Classification & Dual Payment Verification</p>
          </div>
        </div>
        <button
          onClick={() => {
            soundFX.playClick();
            setChatState('INITIAL');
          }}
          className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
          title="Reset conversation"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* CHANNEL SELECTION SCORING MATRIX (9.2) */}
      <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
            9.2 CHANNEL SELECTION
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40 font-mono">
            WhatsApp Selected
          </span>
        </div>
        <p className="text-[11px] text-zinc-300">
          WhatsApp selected because customer has historically responded to payment reminders within 2 hours.
        </p>
      </div>

      {/* Phone Screen Mockup */}
      <div className="flex-1 rounded-xl bg-zinc-950 border border-zinc-800 p-3 flex flex-col justify-between relative shadow-inner overflow-hidden min-h-[320px]">
        {/* WhatsApp Chat Header */}
        <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-900 bg-zinc-900/60 -mx-3 -mt-3 p-3">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
            RA
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
              <span>RecoverAI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <div className="text-[10px] text-zinc-400 truncate">
              Autonomous Revenue Recovery Assistant
            </div>
          </div>
        </div>

        {/* Chat Bubbles (9.3: Exact copy) */}
        <div className="space-y-3 py-2 overflow-y-auto max-h-[220px] pr-1">
          {/* AI Initial Outreach */}
          <div className="max-w-[90%] bg-emerald-950/40 border border-emerald-800/40 rounded-2xl rounded-tl-sm p-3 text-xs text-zinc-200 shadow-sm space-y-2">
            <p className="leading-relaxed">
              Hi <span className="font-semibold text-white">{customerName}</span> 👋
            </p>
            <p className="text-zinc-300 leading-relaxed text-[11px]">
              Your payment of <span className="text-amber-400 font-semibold font-mono">₹{amount.toLocaleString('en-IN')}</span> couldn't be completed.
            </p>
            <p className="text-zinc-300 text-[11px]">
              You can complete your payment securely using your preferred payment method:
            </p>

            {/* 1-Click Razorpay UPI CTA Button */}
            <button
              onClick={() => {
                soundFX.playClick();
                setIsCheckoutOpen(true);
              }}
              className="mt-1 block w-full py-2 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-center text-xs font-bold shadow-md shadow-emerald-900/30 transition-all flex items-center justify-center gap-1.5"
            >
              <span>⚡ Pay ₹{amount.toLocaleString('en-IN')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center justify-end gap-1 text-[10px] text-emerald-400/80 pt-0.5">
              <span>14:32</span>
              <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
            </div>
          </div>

          {/* Branch 1: Customer Said Paid (Confirmed) */}
          {(chatState === 'PAID_VERIFYING' || chatState === 'PAID_CONFIRMED') && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-blue-950/60 border border-blue-800/40 rounded-2xl rounded-tr-sm p-2.5 text-xs text-zinc-200 shadow-sm">
                  <p>Done, I paid using GPay.</p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-blue-400/80 pt-1">
                    <span>14:33</span>
                    <CheckCheck className="w-3 h-3 text-blue-400" />
                  </div>
                </div>
              </div>

              {/* 9.6: Payment Verification Box */}
              <div className="p-2.5 rounded-xl bg-zinc-900/90 border border-emerald-500/40 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-zinc-400 uppercase">9.6 PAYMENT VERIFICATION</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Intent: PAID (94%)
                  </span>
                </div>
                <div className="text-[11px] text-zinc-300">
                  Customer reported: <span className="text-white italic">"Paid via GPay"</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-zinc-800 text-[11px]">
                  <span className="text-zinc-400">Verification Status:</span>
                  <span className="text-emerald-400 font-bold font-mono">
                    {isVerifying ? '⏳ Checking gateway...' : '✓ Payment confirmed'}
                  </span>
                </div>
                {!isVerifying && (
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>Payment ID: <span className="text-white font-bold">{selectedTx?.razorpayPaymentId || 'pay_test_89231'}</span></span>
                    <span className="text-emerald-400 font-black">🟢 RECOVERED</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Test 6: Customer Said Paid (Unverified / Fake Claim) */}
          {chatState === 'PAID_UNVERIFIED' && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-blue-950/60 border border-blue-800/40 rounded-2xl rounded-tr-sm p-2.5 text-xs text-zinc-200 shadow-sm">
                  <p>I paid using GPay.</p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-blue-400/80 pt-1">
                    <span>14:33</span>
                    <CheckCheck className="w-3 h-3 text-blue-400" />
                  </div>
                </div>
              </div>

              {/* 9.6: Payment Verification FAILED Box */}
              <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-500/50 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-zinc-400 uppercase">9.6 PAYMENT VERIFICATION</span>
                  <span className="text-amber-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Intent: PAID (94%)
                  </span>
                </div>
                <div className="text-[11px] text-zinc-300">
                  Customer reported: <span className="text-white italic">"Paid via GPay"</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-red-900/40 text-[11px]">
                  <span className="text-zinc-400">Verification Result:</span>
                  <span className="text-red-400 font-bold font-mono">
                    ❌ No matching payment found
                  </span>
                </div>
                <div className="text-[10px] text-zinc-400 pt-0.5">
                  Status held in <span className="text-amber-400 font-mono font-bold">AWAITING VERIFICATION</span>. Recovery remains unresolved.
                </div>
              </div>
            </div>
          )}

          {/* Branch 2: Customer PTP */}
          {chatState === 'PTP_ACTIVE' && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-blue-950/60 border border-blue-800/40 rounded-2xl rounded-tr-sm p-2.5 text-xs text-zinc-200 shadow-sm">
                  <p>I'll pay on Friday.</p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-blue-400/80 pt-1">
                    <span>14:33</span>
                    <CheckCheck className="w-3 h-3 text-blue-400" />
                  </div>
                </div>
              </div>

              {/* 9.7: PTP Record Box */}
              <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-amber-400 uppercase">9.7 PTP RECORD CREATED</span>
                  <span className="text-amber-400 font-bold font-mono">🟡 PTP ACTIVE</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Customer Promise:</span>
                  <span className="text-white font-medium">Pay on Friday</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Promise Date:</span>
                  <span className="text-amber-400 font-mono font-bold">Aug 27, 2026</span>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-amber-900/40">
                  <span className="text-zinc-400">Next Follow-up:</span>
                  <span className="text-emerald-400 font-mono">Scheduled for Aug 27</span>
                </div>
              </div>
            </div>
          )}

          {/* Branch 3: Customer Unable to Pay */}
          {chatState === 'UNABLE_ESCALATED' && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-blue-950/60 border border-blue-800/40 rounded-2xl rounded-tr-sm p-2.5 text-xs text-zinc-200 shadow-sm">
                  <p>I can't make the payment right now.</p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-blue-400/80 pt-1">
                    <span>14:33</span>
                    <CheckCheck className="w-3 h-3 text-blue-400" />
                  </div>
                </div>
              </div>

              {/* 9.4 & 9.10: Escalated Box */}
              <div className="p-2.5 rounded-xl bg-blue-950/30 border border-blue-500/40 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-blue-400 uppercase">9.10 HUMAN ESCALATION</span>
                  <span className="text-blue-400 font-bold font-mono">🔵 ESCALATED</span>
                </div>
                <div className="text-[11px] text-zinc-300">
                  Intent: <span className="text-white font-mono">UNABLE_TO_PAY</span>
                </div>
                <div className="text-[10px] text-zinc-400 pt-0.5">
                  Automated outreach paused. Escalated to merchant support desk for tailored payment plan.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 9.4 Interactive Simulated Customer Response Controls */}
        <div className="pt-2 border-t border-zinc-900 space-y-1.5">
          <div className="text-[10px] text-zinc-400 flex items-center justify-between">
            <span>Simulate Customer Intent (9.4 & 9.15):</span>
            <span className="text-amber-400 text-[10px] font-mono">4 Branches</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              onClick={() => handleCustomerAction('PAID')}
              className="py-1.5 px-2 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-700/60 text-emerald-400 rounded-lg text-[10px] font-bold transition-all text-center"
            >
              "Done, I paid" (Verified)
            </button>
            <button
              onClick={() => handleCustomerAction('PTP')}
              className="py-1.5 px-2 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-700/60 text-amber-400 rounded-lg text-[10px] font-bold transition-all text-center"
            >
              "I'll pay Friday" (PTP)
            </button>
            <button
              onClick={() => handleCustomerAction('UNABLE')}
              className="py-1.5 px-2 bg-blue-950/40 hover:bg-blue-900/50 border border-blue-700/60 text-blue-400 rounded-lg text-[10px] font-bold transition-all text-center"
            >
              "Can't pay" (Escalate)
            </button>
            <button
              onClick={() => handleCustomerAction('UNVERIFIED_PAID')}
              className="py-1.5 px-2 bg-red-950/40 hover:bg-red-900/50 border border-red-700/60 text-red-400 rounded-lg text-[10px] font-bold transition-all text-center"
              title="Test 6: Customer claims paid, but verification fails"
            >
              "Said Paid" (Unverified)
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Razorpay Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        amount={amount}
        customerName={customerName}
        orderDescription={`Recovered Payment #${selectedTx?.id || 'TXN-0042'}`}
        onSuccess={() => {
          handleCustomerAction('PAID');
        }}
      />
    </div>
  );
};
