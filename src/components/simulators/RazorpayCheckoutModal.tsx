'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Lock, Smartphone, CreditCard, Building2, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import { soundFX } from '@/lib/sound-fx';
import confetti from 'canvas-confetti';

interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  customerName: string;
  orderDescription: string;
  onSuccess: () => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  isOpen,
  onClose,
  amount,
  customerName,
  orderDescription,
  onSuccess,
}) => {
  const [step, setStep] = useState<'SELECT_METHOD' | 'UPI_AUTH' | 'SUCCESS'>('SELECT_METHOD');
  const [selectedApp, setSelectedApp] = useState<string>('Google Pay');
  const [pin, setPin] = useState<string[]>(['', '', '', '']);

  if (!isOpen) return null;

  const handleCompletePayment = () => {
    setStep('UPI_AUTH');
    setTimeout(() => {
      setStep('SUCCESS');
      soundFX.playSuccessChime();
      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.5 },
          colors: ['#10B981', '#F59E0B', '#3B82F6'],
        });
      } catch (e) {}
      onSuccess();
    }, 1800);
  };

  const handleResetAndClose = () => {
    setStep('SELECT_METHOD');
    setPin(['', '', '', '']);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-2xl bg-[#0e0f14] border border-blue-500/30 shadow-2xl shadow-blue-500/10 overflow-hidden text-xs">
        {/* Top Razorpay Branded Bar */}
        <div className="bg-gradient-to-r from-blue-900/60 via-[#0c2340] to-blue-900/60 p-4 border-b border-blue-800/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-sm shadow-md">
              R
            </div>
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-1.5">
                <span>Razorpay Checkout</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 border border-blue-700/50">
                  Test Mode
                </span>
              </div>
              <p className="text-[10px] text-zinc-400">Mapple Recovery 1-Click Intent</p>
            </div>
          </div>

          <button
            onClick={handleResetAndClose}
            className="text-zinc-400 hover:text-white p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Amount Banner */}
        <div className="p-4 bg-zinc-950/70 border-b border-zinc-800/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-zinc-400">{orderDescription}</div>
            <div className="text-zinc-300 font-medium text-[11px]">{customerName}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-black text-white flex items-baseline justify-end gap-0.5">
              <span className="text-amber-400 text-sm">₹</span>
              <span>{amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="text-[10px] text-emerald-400 flex items-center justify-end gap-1">
              <ShieldCheck className="w-3 h-3" /> 256-bit Secure
            </div>
          </div>
        </div>

        {/* Content Body based on Step */}
        <div className="p-5">
          {step === 'SELECT_METHOD' && (
            <div className="space-y-4">
              <div className="text-zinc-400 font-medium text-[11px] uppercase tracking-wider">
                Recommended UPI Apps (1-Click Recovery)
              </div>

              <div className="space-y-2">
                {[
                  { name: 'Google Pay', subtitle: 'Instant UPI Intent', icon: Smartphone, default: true },
                  { name: 'PhonePe', subtitle: 'UPI Mandate / Direct', icon: Smartphone },
                  { name: 'Paytm UPI', subtitle: 'Fast Checkout', icon: Smartphone },
                  { name: 'Credit / Debit Card', subtitle: 'Auto-Tokenization', icon: CreditCard },
                ].map((method) => (
                  <button
                    key={method.name}
                    onClick={() => setSelectedApp(method.name)}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${
                      selectedApp === method.name
                        ? 'bg-blue-950/40 border-blue-500 text-white shadow-md shadow-blue-500/10'
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-zinc-900 text-blue-400 border border-zinc-800">
                        <method.icon className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-xs">{method.name}</div>
                        <div className="text-[10px] text-zinc-400">{method.subtitle}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {selectedApp === method.name && (
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleCompletePayment}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all mt-4"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Pay ₹{amount.toLocaleString('en-IN')} via {selectedApp}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {step === 'UPI_AUTH' && (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">Authorizing with {selectedApp}...</h3>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Connecting to NPCI UPI Switch · 1-Click Fast Track
                </p>
              </div>

              {/* Simulated PIN Dots */}
              <div className="flex items-center justify-center gap-3 pt-2">
                {[1, 2, 3, 4].map((d) => (
                  <div key={d} className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                ))}
              </div>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                  Payment Captured
                </span>
                <h3 className="text-base font-extrabold text-white mt-1.5">
                  ₹{amount.toLocaleString('en-IN')} Successfully Recovered!
                </h3>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Razorpay Payment ID: <span className="font-mono text-zinc-300">pay_rec_{Math.random().toString(36).substring(2, 9)}</span>
                </p>
              </div>

              <button
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs border border-zinc-700 transition-all mt-2"
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
