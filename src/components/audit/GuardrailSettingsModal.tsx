'use client';

import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Moon, 
  BellOff, 
  AlertTriangle, 
  Check, 
  Sliders, 
  ShieldAlert, 
  Sparkles, 
  UserCheck,
  History,
  GitBranch,
  Layers
} from 'lucide-react';
import { GuardrailConfig } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface GuardrailSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GuardrailConfig;
  onSave: (config: GuardrailConfig) => void;
}

export const GuardrailSettingsModal: React.FC<GuardrailSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => {
  const [localConfig, setLocalConfig] = useState<GuardrailConfig>(config);

  React.useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  if (!isOpen) return null;

  const handleSave = () => {
    soundFX.playSuccessChime();
    // 5.4: Bump policy version upon merchant modification
    const currentVerNum = parseFloat(localConfig.policyVersion?.replace('v', '') || '2.4');
    const newVersion = `v${(currentVerNum + 0.1).toFixed(1)}`;
    const nowTime = new Date().toLocaleTimeString();

    onSave({
      ...localConfig,
      policyVersion: newVersion,
      lastUpdated: `Today, ${nowTime} IST`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="glass-panel-glow w-full max-w-2xl rounded-2xl p-6 relative overflow-hidden shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header (5.1 & 5.4) */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white uppercase tracking-wide">
                  5.1 — Autonomous Recovery Policy & Governance Layer
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-amber-950 text-amber-400 border border-amber-800/40">
                  {localConfig.policyVersion || 'v2.4'}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Deterministic authority layer · Last updated: {localConfig.lastUpdated || 'Today, 14:32 IST'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Controls Grouped by Section (5.1) */}
        <div className="space-y-4 py-1 text-xs">
          {/* SECTION 1: 💰 TRANSACTION LIMITS */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <span>💰 TRANSACTION LIMITS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Max Autonomous Amount */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Maximum Autonomous Recovery Amount</div>
                <div className="text-zinc-400 text-[11px]">Amounts exceeding limit require human review</div>
                <select
                  value={localConfig.maxAutonomousAmount || 10000}
                  onChange={(e) => setLocalConfig({ ...localConfig, maxAutonomousAmount: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-amber-400 font-bold font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={5000}>₹5,000</option>
                  <option value={10000}>₹10,000 (Default)</option>
                  <option value={25000}>₹25,000</option>
                  <option value={50000}>₹50,000</option>
                </select>
              </div>

              {/* Max Single Attempt Amount */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Maximum Single Recovery Attempt</div>
                <div className="text-zinc-400 text-[11px]">Ceiling for a single automated UPI debit</div>
                <select
                  value={localConfig.maxSingleAttemptAmount || 5000}
                  onChange={(e) => setLocalConfig({ ...localConfig, maxSingleAttemptAmount: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={2500}>₹2,500</option>
                  <option value={5000}>₹5,000 (Default)</option>
                  <option value={10000}>₹10,000</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 2: 🔄 ATTEMPT LIMITS */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <span>🔄 ATTEMPT LIMITS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Max Dunning Attempts */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Maximum Recovery Attempts</div>
                <div className="text-zinc-400 text-[11px]">Enforce terminal stop after N touches</div>
                <select
                  value={localConfig.maxDunningAttempts || 3}
                  onChange={(e) => setLocalConfig({ ...localConfig, maxDunningAttempts: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={2}>2 Attempts</option>
                  <option value={3}>3 Attempts (RBI Guideline)</option>
                  <option value={4}>4 Attempts</option>
                </select>
              </div>

              {/* Min Time Between Attempts */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Minimum Time Between Attempts</div>
                <div className="text-zinc-400 text-[11px]">Anti-spam interval between retries</div>
                <select
                  value={localConfig.minTimeBetweenAttemptsHours || 6}
                  onChange={(e) => setLocalConfig({ ...localConfig, minTimeBetweenAttemptsHours: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={3}>3 Hours</option>
                  <option value={6}>6 Hours (Default)</option>
                  <option value={12}>12 Hours</option>
                  <option value={24}>24 Hours</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: 🤖 AI CONFIDENCE THRESHOLDS */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <span>🤖 AI CONFIDENCE THRESHOLDS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Min Recovery Probability */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Minimum Recovery Probability</div>
                <div className="text-zinc-400 text-[11px]">Bypass autonomous flow if probability &lt; threshold</div>
                <select
                  value={localConfig.minRecoveryProbability || 65}
                  onChange={(e) => setLocalConfig({ ...localConfig, minRecoveryProbability: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-emerald-400 font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={50}>50% Minimum</option>
                  <option value={65}>65% Minimum (Recommended)</option>
                  <option value={75}>75% Minimum</option>
                </select>
              </div>

              {/* Min Decision Confidence */}
              <div className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1.5">
                <div className="font-semibold text-white">Minimum AI Decision Confidence</div>
                <div className="text-zinc-400 text-[11px]">Minimum agent confidence to auto-execute</div>
                <select
                  value={localConfig.minDecisionConfidence || 80}
                  onChange={(e) => setLocalConfig({ ...localConfig, minDecisionConfidence: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-2.5 py-1.5 text-amber-400 font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={70}>70% Minimum</option>
                  <option value={80}>80% Minimum (Standard)</option>
                  <option value={90}>90% Minimum</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 4: ⚠️ RISK CONTROLS & SAFETY */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <span>⚠️ RISK CONTROLS & CUSTOMER PROTECTION</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* High Risk -> Human Approval */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/70 border border-zinc-800">
                <div>
                  <div className="font-semibold text-white">High-Risk Transactions</div>
                  <div className="text-zinc-400 text-[11px]">Require human supervisor signoff</div>
                </div>
                <input
                  type="checkbox"
                  checked={localConfig.requireHumanApprovalOnHighRisk}
                  onChange={(e) => setLocalConfig({ ...localConfig, requireHumanApprovalOnHighRisk: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </div>

              {/* Customer Dispute -> STOP */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/70 border border-zinc-800">
                <div>
                  <div className="font-semibold text-white">Customer Dispute Detected</div>
                  <div className="text-zinc-400 text-[11px]">Instantly STOP recovery to prevent disputes</div>
                </div>
                <input
                  type="checkbox"
                  checked={localConfig.stopOnDispute}
                  onChange={(e) => setLocalConfig({ ...localConfig, stopOnDispute: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
          <span className="text-[11px] text-zinc-500 font-mono italic">
            "AI has intelligence · Policy has authority · Audit has evidence."
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold shadow-lg shadow-amber-500/20"
            >
              <Check className="w-3.5 h-3.5" /> Save Policies (v{parseFloat(localConfig.policyVersion?.replace('v', '') || '2.4') + 0.1})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
