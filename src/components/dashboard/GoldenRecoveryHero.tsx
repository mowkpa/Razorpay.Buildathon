'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  Brain, 
  ShieldCheck, 
  ScrollText, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  ShieldAlert, 
  AlertCircle,
  Copy,
  Lock,
  Zap
} from 'lucide-react';
import { soundFX } from '@/lib/sound-fx';

export const GoldenRecoveryHero: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'DECISION' | 'POLICY' | 'AUDIT'>('DECISION');
  const [policyScenario, setPolicyScenario] = useState<'APPROVED_4999' | 'BLOCKED_75000'>('APPROVED_4999');
  const [copiedCid, setCopiedCid] = useState(false);

  const handleCopyCid = () => {
    soundFX.playClick();
    navigator.clipboard.writeText('rec_8f92a71');
    setCopiedCid(true);
    setTimeout(() => setCopiedCid(false), 2000);
  };

  return (
    <div className="glass-panel-glow rounded-2xl p-6 relative overflow-hidden border border-amber-500/40 space-y-6 shadow-2xl">
      {/* 4. Golden Recovery Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
              ⭐ HERO CASE 1: THE GOLDEN RECOVERY LIFECYCLE
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/40">
              ✓ RECOVERED
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Single transaction lifecycle demonstrating: <strong className="text-zinc-200">AI Diagnosis → Deterministic Policy Gate → 1-Click Outreach → Webhook Verification</strong>
          </p>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <div className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center gap-1.5">
            <span className="text-zinc-500">TXN:</span>
            <strong className="text-amber-400">tx_live_mt4ycbvp</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 font-bold">
            ₹4,999.00
          </div>
          <button
            onClick={handleCopyCid}
            className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-all flex items-center gap-1"
          >
            <Copy className="w-3 h-3 text-sky-400" />
            <span>{copiedCid ? 'Copied!' : 'rec_8f92a71'}</span>
          </button>
        </div>
      </div>

      {/* Visual Stepper of the Golden Transaction */}
      <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850">
        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mb-2 font-bold flex items-center justify-between">
          <span>Complete State Progression</span>
          <span className="text-emerald-400">Total Latency: 3.8 hrs</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-rose-950/60 text-rose-400 border border-rose-800/40 font-bold">
            FAILED (INSUFFICIENT_FUNDS)
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="px-2.5 py-1 rounded-lg bg-sky-950/60 text-sky-400 border border-sky-800/40 font-bold">
            AI ANALYSIS (87% PROB)
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="px-2.5 py-1 rounded-lg bg-purple-950/60 text-purple-400 border border-purple-800/40 font-bold">
            WHATSAPP 1-CLICK LINK
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-800/40 font-bold">
            POLICY APPROVED
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="px-2.5 py-1 rounded-lg bg-blue-950/60 text-blue-400 border border-blue-800/40 font-bold">
            CUSTOMER PAID
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-extrabold flex items-center gap-1 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> RECOVERED (+₹4,999)
          </span>
        </div>
      </div>

      {/* Tabs to Toggle Between: AI DECISION | POLICY GATE | AUDIT TIMELINE */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => {
            soundFX.playClick();
            setActiveTab('DECISION');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition-all ${
            activeTab === 'DECISION'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>5. AI DECISION ENGINE</span>
        </button>

        <button
          onClick={() => {
            soundFX.playClick();
            setActiveTab('POLICY');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition-all ${
            activeTab === 'POLICY'
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>6. POLICY GATE (BOUNDED AUTONOMY)</span>
        </button>

        <button
          onClick={() => {
            soundFX.playClick();
            setActiveTab('AUDIT');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition-all ${
            activeTab === 'AUDIT'
              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ScrollText className="w-3.5 h-3.5" />
          <span>7. AUDIT TIMELINE STORY</span>
        </button>
      </div>

      {/* 5. TAB 1: AI DECISION PANEL */}
      {activeTab === 'DECISION' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-5 p-4 rounded-xl bg-zinc-950/90 border border-sky-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400">Recovery Probability</span>
              <strong className="text-emerald-400 text-sm">87%</strong>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-1.5">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '87%' }}></div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400">AI Confidence</span>
              <strong className="text-sky-400 text-sm">94%</strong>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-1.5">
              <div className="bg-sky-400 h-1.5 rounded-full" style={{ width: '94%' }}></div>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400">Expected Recovery</span>
              <strong className="text-amber-400 text-sm">₹4,349 (87% of ₹4,999)</strong>
            </div>

            <div className="pt-2 border-t border-zinc-800 text-xs font-mono">
              <span className="text-zinc-400">Recommended Action:</span>
              <div className="mt-1 px-2.5 py-1.5 rounded bg-purple-950/60 text-purple-300 font-bold border border-purple-800/40 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                <span>WhatsApp 1-Click UPI Recovery</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 p-4 rounded-xl bg-zinc-950/90 border border-zinc-800 space-y-3">
            <div>
              <div className="text-[11px] font-bold font-mono text-zinc-400 uppercase">
                AI Reasoning
              </div>
              <p className="text-xs text-zinc-200 mt-1 leading-relaxed">
                Customer has previously completed 8 UPI payments successfully. The failure reason (<code className="text-amber-400">INSUFFICIENT_FUNDS</code>) is transient and historical data predicts bank balance replenishment within 4 hours.
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-800">
              <div className="text-[11px] font-bold font-mono text-zinc-400 uppercase">
                Next Best Action
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                Send contextual recovery message with personalized one-click UPI deep-link.
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-800">
              <div className="text-[11px] font-bold font-mono text-amber-400 uppercase flex items-center gap-1">
                <Zap className="w-3 h-3" /> WHY THIS ACTION? (EVIDENCE MATRIX)
              </div>
              <ul className="text-[11px] text-zinc-300 mt-1.5 space-y-1 font-mono">
                <li className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-bold">1.</span>
                  <span>Customer's 8 prior successful transactions were on UPI Intent rail.</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-bold">2.</span>
                  <span>Amount (₹4,999) is within autonomous recovery limit (&lt; ₹10,000).</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-bold">3.</span>
                  <span>WhatsApp 1-Click links have 4.2x higher recovery conversion than SMS.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB 2: POLICY GATE (BOUNDED AUTONOMY) */}
      {activeTab === 'POLICY' && (
        <div className="p-4 rounded-xl bg-zinc-950/90 border border-amber-500/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold font-mono text-white">
                DETERMINISTIC GUARDRAIL VERIFICATION (POLICY v2.4)
              </span>
            </div>

            {/* Scenario toggle to show judge both Approve and Block */}
            <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800 text-[11px] font-mono">
              <button
                onClick={() => setPolicyScenario('APPROVED_4999')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  policyScenario === 'APPROVED_4999'
                    ? 'bg-emerald-500 text-black font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Case 1: ₹4,999 (Approved)
              </button>
              <button
                onClick={() => setPolicyScenario('BLOCKED_75000')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  policyScenario === 'BLOCKED_75000'
                    ? 'bg-rose-500 text-black font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Case 2: ₹75,000 (Blocked)
              </button>
            </div>
          </div>

          {policyScenario === 'APPROVED_4999' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 text-xs font-mono">
                <div className="text-zinc-400 font-bold uppercase text-[10px]">Merchant Rules Checklist</div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>Risk threshold (&le; Medium)</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">✓ PASS</span>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>Amount threshold (₹4,999 &le; ₹10,000 max)</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">✓ PASS</span>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>Dunning retry limit (&le; 3 attempts)</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">✓ PASS (Attempt 1)</span>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>Customer consent & cooling window</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">✓ PASS</span>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>Channel policy (WhatsApp 1-Click)</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">✓ PASS</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">Policy Verdict</span>
                  <div className="text-lg font-black font-mono text-emerald-400 mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>✓ ACTION APPROVED</span>
                  </div>
                  <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                    AI recommendation is 100% compliant with merchant guardrails. Autonomous execution authorized without supervisor bottleneck.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-zinc-400 pt-2 border-t border-emerald-800/40">
                  Enforced deterministically by policy engine before funds or messages move.
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 text-xs font-mono">
                <div className="text-zinc-400 font-bold uppercase text-[10px]">Merchant Rules Checklist</div>
                <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-800/50 flex items-center justify-between">
                  <span>Amount threshold (₹75,000 &gt; ₹10,000 max)</span>
                  <span className="text-rose-400 font-bold flex items-center gap-1">✕ FAILED</span>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <span>High-Value Supervisor Gate</span>
                  <span className="text-amber-400 font-bold flex items-center gap-1">⚠ TRIGGERED</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-mono text-rose-400 uppercase font-bold">Policy Verdict</span>
                  <div className="text-lg font-black font-mono text-rose-400 mt-1 flex items-center gap-1.5">
                    <ShieldAlert className="w-5 h-5" />
                    <span>✕ ACTION BLOCKED</span>
                  </div>
                  <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                    <strong>Reason:</strong> Transaction exceeds autonomous recovery limit (₹75,000 &gt; ₹10,000). AI action suppressed.
                  </p>
                  <p className="text-xs text-amber-300 mt-1">
                    <strong>Escalation:</strong> Gated to Human Review Queue. AI recommendation &ne; permission.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-zinc-400 pt-2 border-t border-rose-800/40">
                  Zero money moved. Zero messages sent without human approval.
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. TAB 3: AUDIT TIMELINE STORY */}
      {activeTab === 'AUDIT' && (
        <div className="p-4 rounded-xl bg-zinc-950/90 border border-purple-500/30 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
              <ScrollText className="w-4 h-4 text-purple-400" />
              CHRONOLOGICAL AUDIT TRAIL — TXN_LIVE_MT4YCBVP
            </span>
            <span className="text-[10px] font-mono text-zinc-400">
              Correlation ID: <strong className="text-sky-400">rec_8f92a71</strong>
            </span>
          </div>

          <div className="relative pl-6 space-y-3 border-l-2 border-zinc-800 text-xs font-mono">
            {/* Event 1 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-rose-500 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:31:02 UTC</span>
                <span className="font-bold text-rose-400">PAYMENT_FAILED</span>
                <span className="text-zinc-400">(₹4,999 · INSUFFICIENT_FUNDS)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">Initial payment attempt failed on UPI Intent rail.</p>
            </div>

            {/* Event 2 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-sky-500 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:31:03 UTC</span>
                <span className="font-bold text-sky-400">AI_ANALYSIS</span>
                <span className="text-zinc-400">(Recovery Prob: 87%, Conf: 94%)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">AI diagnosed temporary liquidity. Recommends WhatsApp 1-Click recovery.</p>
            </div>

            {/* Event 3 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-amber-500 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:31:04 UTC</span>
                <span className="font-bold text-amber-400">POLICY_CHECK</span>
                <span className="text-emerald-400 font-bold">✓ APPROVED</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">All 5 merchant policy guardrails verified and passed (Policy v2.4).</p>
            </div>

            {/* Event 4 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-purple-500 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:31:05 UTC</span>
                <span className="font-bold text-purple-400">RECOVERY_ACTION</span>
                <span className="text-zinc-400">(WhatsApp Link Dispatched)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">Contextual payment link sent to +91 98450 11223.</p>
            </div>

            {/* Event 5 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:34:19 UTC</span>
                <span className="font-bold text-blue-400">CUSTOMER_ACTION</span>
                <span className="text-zinc-400">(UPI Intent Link Clicked)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">Customer authorized GPay settlement from notification.</p>
            </div>

            {/* Event 6 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-4 ring-zinc-950"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:34:22 UTC</span>
                <span className="font-bold text-emerald-400">PAYMENT_CONFIRMED</span>
                <span className="text-zinc-400">(Razorpay HMAC-SHA256 Webhook)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">Raw-body signature verified. Event evt_gold_8f92 processed.</p>
            </div>

            {/* Event 7 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-zinc-950 animate-ping"></span>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">10:34:23 UTC</span>
                <span className="font-black text-emerald-400">TRANSACTION_RECOVERED</span>
                <strong className="text-white">+₹4,999.00</strong>
              </div>
              <p className="text-[11px] text-emerald-400 mt-0.5 font-bold">Finite state machine transitioned state to RECOVERED_SUCCESS.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
