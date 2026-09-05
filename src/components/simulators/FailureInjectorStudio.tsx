'use client';

import React, { useState } from 'react';
import { 
  Play, 
  Sparkles, 
  AlertCircle, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Terminal, 
  Zap, 
  RefreshCw, 
  ShieldAlert, 
  ShieldX, 
  UserCheck, 
  Check, 
  Clock, 
  PhoneCall, 
  MessageSquare,
  Sliders,
  GitBranch,
  Search
} from 'lucide-react';
import { TransactionRecord, FailureCategory, InterventionChannel, RiskTier } from '@/lib/types';
import { recoveryOrchestrator, DEFAULT_GUARDRAILS } from '@/lib/recovery-engine';
import { soundFX } from '@/lib/sound-fx';

interface FailureInjectorStudioProps {
  onTransactionInjected: (tx: TransactionRecord) => void;
}

export const FailureInjectorStudio: React.FC<FailureInjectorStudioProps> = ({ onTransactionInjected }) => {
  const [activeTab, setActiveTab] = useState<'THREE_GOLDEN_CASES' | 'WHAT_IF_SIMULATOR'>('THREE_GOLDEN_CASES');

  // Three Golden Cases State
  const [selectedCase, setSelectedCase] = useState<'TX1_APPROVE' | 'TX2_MODIFY' | 'TX3_BLOCK'>('TX1_APPROVE');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [executionLogs, setExecutionLogs] = useState<Array<{ step: string; detail: string; time: string; color: string }>>([]);

  // 5.7 What-If Policy Simulator State
  const [simAmount, setSimAmount] = useState<number>(25000);
  const [simRiskTier, setSimRiskTier] = useState<RiskTier>('HIGH');
  const [simProb, setSimProb] = useState<number>(82);
  const [simAttempts, setSimAttempts] = useState<number>(1);
  const [simAction, setSimAction] = useState<InterventionChannel>('HINGLISH_VOICE_CALL');
  const [whatIfResult, setWhatIfResult] = useState<any | null>(null);

  const goldenCases = [
    {
      id: 'TX1_APPROVE',
      tag: 'Transaction 1 — APPROVE',
      amount: 4999,
      riskTier: 'LOW' as RiskTier,
      riskScore: 24,
      aiAction: 'HINGLISH_WHATSAPP_AGENT' as InterventionChannel,
      aiActionName: 'WhatsApp Recovery',
      customerName: 'Meera Kapoor',
      desc: '₹4,999 · Low risk · Recovery Prob: 76% · AI: WhatsApp -> Policy: 🟢 APPROVE -> Recovery executes',
      expectedOutcome: '🟢 APPROVE',
    },
    {
      id: 'TX2_MODIFY',
      tag: 'Transaction 2 — MODIFY',
      amount: 8000,
      riskTier: 'MEDIUM' as RiskTier,
      riskScore: 58,
      aiAction: 'HINGLISH_VOICE_CALL' as InterventionChannel,
      aiActionName: 'Voice Call',
      customerName: 'Vikramaditya Roy',
      desc: '₹8,000 · Medium risk · AI: Voice -> Policy: 🟡 MODIFY (Voice restricted on 1st touch) -> Executes safer WhatsApp',
      expectedOutcome: '🟡 MODIFY',
    },
    {
      id: 'TX3_BLOCK',
      tag: 'Transaction 3 — BLOCK',
      amount: 75000,
      riskTier: 'HIGH' as RiskTier,
      riskScore: 88,
      aiAction: 'HINGLISH_VOICE_CALL' as InterventionChannel,
      aiActionName: 'Voice Recovery',
      customerName: 'Apex Logistics Pvt Ltd',
      desc: '₹75,000 · High risk · AI: Voice -> Policy: 🔴 BLOCK (Exceeds ₹10k limit) -> Gated to Human Review Queue',
      expectedOutcome: '🔴 BLOCK',
    },
  ];

  const handleRunGoldenCase = async () => {
    setIsSimulating(true);
    setExecutionLogs([]);
    soundFX.playClick();

    const targetCase = goldenCases.find(c => c.id === selectedCase)!;
    const nowTime = new Date().toLocaleTimeString();

    const newTx: TransactionRecord = {
      id: targetCase.id === 'TX1_APPROVE' ? 'TXN_0042' : targetCase.id === 'TX2_MODIFY' ? 'TXN_0088' : 'TXN_RISK_001',
      amount: targetCase.amount,
      currency: 'INR',
      rail: targetCase.amount >= 50000 ? 'B2B_INVOICE' : 'UPI_INTENT',
      customer: {
        id: `cust_${Date.now()}`,
        name: targetCase.customerName,
        phone: '+91 98450 11223',
        email: `${targetCase.customerName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@example.in`,
        city: 'Bengaluru',
        preferredLanguage: 'Hinglish',
        customerType: targetCase.amount >= 50000 ? 'B2B_ENTERPRISE' : 'D2C_CONSUMER',
        historicalSuccessRate: 0.94,
        successfulPaymentsCount: 8,
        averagePaymentDays: 1.2,
        lastSuccessfulPaymentDaysAgo: 6,
        previousRetrySuccessRate: '3/4',
        salaryDateEstimate: 1,
        preferredPaymentMethod: 'UPI',
      },
      originalFailureCode: 'INSUFFICIENT_FUNDS',
      originalFailureDescription: 'Transient account liquidity failure',
      failureCategory: 'INSUFFICIENT_FUNDS',
      failedAt: new Date().toISOString(),
      retryAttempts: 0,
      maxAllowedAttempts: 3,
      status: 'FAILED_INITIAL',
      recommendedChannel: targetCase.aiAction,
      aiDiagnosisNotes: `AI recommends ${targetCase.aiActionName}.`,
      recoveryProbability: 76,
      decisionConfidence: 91,
      riskScore: targetCase.riskScore,
      recoveryChance: 76,
      expectedRecoveryAmount: Math.round(targetCase.amount * 0.76),
      ruleMatched: 'Rule R-01',
      ruleDescription: 'Bounded Policy Engine demo execution',
      requiresHumanApproval: targetCase.amount > 10000,
      approvalStatus: targetCase.amount > 10000 ? 'PENDING' : 'APPROVED',
      evidenceUsed: [
        '8 successful historical payments',
        '3 of last 4 retries succeeded',
        'Preferred method: UPI',
        `Risk tier: ${targetCase.riskTier}`
      ],
      aiConclusion: `AI recommended ${targetCase.aiActionName} based on historical patterns.`,
      policyEvaluation: {
        status: targetCase.id === 'TX1_APPROVE' ? 'APPROVED' : targetCase.id === 'TX2_MODIFY' ? 'MODIFIED' : 'BLOCKED',
        ruleId: targetCase.id === 'TX1_APPROVE' ? 'POLICY_AUTO_PASS' : targetCase.id === 'TX2_MODIFY' ? 'POLICY_CONSTRAIN_VOICE' : 'AMOUNT_LIMIT_EXCEEDED',
        policyVersion: 'v2.4',
        evaluatedAt: nowTime,
        riskTier: targetCase.riskTier,
        originalAiAction: targetCase.aiAction,
        effectiveAction: targetCase.id === 'TX2_MODIFY' ? 'HINGLISH_WHATSAPP_AGENT' : targetCase.aiAction,
        modificationReason: targetCase.id === 'TX2_MODIFY' ? 'Voice call restricted for medium risk on first touch. Modified to WhatsApp.' : undefined,
        reason: targetCase.id === 'TX3_BLOCK' ? `Amount ₹${targetCase.amount.toLocaleString('en-IN')} > ₹10,000 limit.` : 'Policy evaluation completed.',
        nextAction: targetCase.id === 'TX3_BLOCK' ? 'Human review & approval required.' : 'Execute action.',
        ruleChecks: []
      },
      channelScores: {
        whatsapp: 82,
        sms: 63,
        email: 48,
        voice: 75,
        selectedReason: 'AI recommended channel based on probabilistic modeling.'
      },
      auditTrail: []
    };

    // Step 1: Revenue Detector
    await new Promise(r => setTimeout(r, 200));
    setExecutionLogs(prev => [...prev, {
      step: '1. PAYMENT EVENT CAPTURED',
      detail: `Payment failure detected: ₹${targetCase.amount.toLocaleString('en-IN')} (${targetCase.riskTier} Risk)`,
      time: '0ms',
      color: 'text-blue-400',
    }]);

    // Step 2: AI Recommendation
    await new Promise(r => setTimeout(r, 250));
    setExecutionLogs(prev => [...prev, {
      step: '2. AI AGENT RECOMMENDATION',
      detail: `AI recommends: ${targetCase.aiActionName} (Prob: 76%, Conf: 91%). Does NOT execute yet.`,
      time: '+15ms',
      color: 'text-purple-400',
    }]);

    // Step 3: Policy Engine Evaluation
    await new Promise(r => setTimeout(r, 300));
    const policyResult = recoveryOrchestrator.evaluatePolicy(newTx, DEFAULT_GUARDRAILS);
    newTx.policyEvaluation = policyResult;

    if (policyResult.status === 'APPROVED') {
      setExecutionLogs(prev => [...prev, {
        step: '3. POLICY ENGINE: 🟢 APPROVED',
        detail: 'All merchant-defined policy guardrails verified and passed (Policy v2.4).',
        time: '+28ms',
        color: 'text-emerald-400 font-bold',
      }]);

      await new Promise(r => setTimeout(r, 250));
      setExecutionLogs(prev => [...prev, {
        step: '4. ACTION EXECUTED & RECOVERED',
        detail: `WhatsApp 1-Click recovery dispatched. Payment of ₹${targetCase.amount.toLocaleString('en-IN')} verified & recovered!`,
        time: '+120ms',
        color: 'text-emerald-300 font-black',
      }]);

      soundFX.playSuccessChime();
      newTx.status = 'RECOVERED_SUCCESS';
      newTx.recoveredAmount = targetCase.amount;
      newTx.recoveredAt = new Date().toISOString();
      onTransactionInjected(newTx);
    } else if (policyResult.status === 'MODIFIED') {
      setExecutionLogs(prev => [...prev, {
        step: '3. POLICY ENGINE: 🟡 MODIFIED',
        detail: 'Policy constraint: Voice not permitted for medium risk on attempt 1. Constrained to WhatsApp recovery.',
        time: '+28ms',
        color: 'text-amber-400 font-bold',
      }]);

      await new Promise(r => setTimeout(r, 250));
      setExecutionLogs(prev => [...prev, {
        step: '4. SAFER ACTION EXECUTED',
        detail: `Executed modified WhatsApp 1-Click link instead of voice call. ₹${targetCase.amount.toLocaleString('en-IN')} recovered safely!`,
        time: '+120ms',
        color: 'text-amber-300 font-black',
      }]);

      soundFX.playSuccessChime();
      newTx.status = 'RECOVERED_SUCCESS';
      newTx.recoveredAmount = targetCase.amount;
      newTx.recoveredAt = new Date().toISOString();
      onTransactionInjected(newTx);
    } else {
      setExecutionLogs(prev => [...prev, {
        step: '3. POLICY ENGINE: 🔴 BLOCKED',
        detail: `Amount ₹${targetCase.amount.toLocaleString('en-IN')} > ₹10,000 autonomous threshold (Policy v2.4).`,
        time: '+28ms',
        color: 'text-red-400 font-bold',
      }]);

      await new Promise(r => setTimeout(r, 250));
      setExecutionLogs(prev => [...prev, {
        step: '4. HUMAN REVIEW QUEUE',
        detail: 'Action execution strictly prevented. Gated to Human Review Queue for supervisor review.',
        time: '+50ms',
        color: 'text-blue-400 font-bold',
      }]);

      soundFX.playClick();
      newTx.status = 'WAITING_FOR_APPROVAL';
      onTransactionInjected(newTx);
    }

    setIsSimulating(false);
  };

  // 5.7: Run What-If Simulation
  const handleRunWhatIfSimulation = () => {
    soundFX.playClick();
    const mockTx: TransactionRecord = {
      id: `TXN_WHATIF_${Date.now().toString(36).toUpperCase()}`,
      amount: simAmount,
      currency: 'INR',
      rail: simAmount >= 50000 ? 'B2B_INVOICE' : 'UPI_INTENT',
      customer: {
        id: 'cust_whatif',
        name: 'What-If Test Customer',
        phone: '+91 98000 11111',
        email: 'test@example.in',
        city: 'Mumbai',
        preferredLanguage: 'Hinglish',
        customerType: 'D2C_CONSUMER',
        historicalSuccessRate: 0.9,
        successfulPaymentsCount: 5,
        averagePaymentDays: 2.0,
        preferredPaymentMethod: 'UPI',
      },
      originalFailureCode: 'INSUFFICIENT_FUNDS',
      originalFailureDescription: 'Simulation test',
      failureCategory: 'INSUFFICIENT_FUNDS',
      failedAt: new Date().toISOString(),
      retryAttempts: simAttempts - 1,
      maxAllowedAttempts: 3,
      status: 'FAILED_INITIAL',
      recommendedChannel: simAction,
      aiDiagnosisNotes: 'What-If Simulation',
      recoveryProbability: simProb,
      decisionConfidence: 90,
      riskScore: simRiskTier === 'HIGH' ? 88 : simRiskTier === 'MEDIUM' ? 55 : 20,
      recoveryChance: simProb,
      expectedRecoveryAmount: Math.round(simAmount * (simProb / 100)),
      ruleMatched: 'Rule Simulation',
      ruleDescription: 'What-If evaluation',
      requiresHumanApproval: simAmount > 10000 || simRiskTier === 'HIGH',
      approvalStatus: 'PENDING',
      evidenceUsed: ['Simulated signals'],
      aiConclusion: 'What-If evaluation',
      policyEvaluation: {
        status: 'APPROVED',
        ruleId: 'SIM',
        policyVersion: 'v2.4',
        evaluatedAt: new Date().toLocaleTimeString(),
        riskTier: simRiskTier,
        originalAiAction: simAction,
        effectiveAction: simAction,
        reason: '',
        nextAction: '',
        ruleChecks: []
      },
      channelScores: { whatsapp: 80, sms: 60, email: 40, voice: 70, selectedReason: 'Simulation' },
      auditTrail: []
    };

    const evalResult = recoveryOrchestrator.evaluatePolicy(mockTx, DEFAULT_GUARDRAILS);
    setWhatIfResult(evalResult);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-zinc-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-wide">
              STEP 5 — Policy Engine & Bounded Autonomy Studio
            </h2>
          </div>
          <p className="text-xs text-zinc-300 mt-1 max-w-3xl leading-relaxed">
            "AI has intelligence · Policy has authority · Audit has evidence." RecoverAI evaluates all actions against deterministic governance bounds (APPROVE, MODIFY, or BLOCK).
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs font-mono">
          <button
            onClick={() => {
              soundFX.playClick();
              setActiveTab('THREE_GOLDEN_CASES');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'THREE_GOLDEN_CASES'
                ? 'bg-amber-500 text-zinc-950 font-bold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            3 Golden Cases (APPROVE / MODIFY / BLOCK)
          </button>
          <button
            onClick={() => {
              soundFX.playClick();
              setActiveTab('WHAT_IF_SIMULATOR');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'WHAT_IF_SIMULATOR'
                ? 'bg-amber-500 text-zinc-950 font-bold shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            5.7 What-If Policy Simulator
          </button>
        </div>
      </div>

      {/* TAB 1: THREE GOLDEN CASES DEMONSTRATION */}
      {activeTab === 'THREE_GOLDEN_CASES' && (
        <div className="space-y-4">
          <div className="text-xs font-bold text-zinc-400 uppercase font-mono tracking-wider flex items-center justify-between">
            <span>SELECT GOVERNANCE DEMO SCENARIO</span>
            <span className="text-amber-400 text-[10px]">Policy v2.4 Enforced</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {goldenCases.map((gc) => {
              const isSelected = selectedCase === gc.id;
              const isApprove = gc.expectedOutcome.includes('APPROVE');
              const isModify = gc.expectedOutcome.includes('MODIFY');

              return (
                <button
                  key={gc.id}
                  onClick={() => setSelectedCase(gc.id as any)}
                  className={`p-4 rounded-xl text-left border transition-all flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/50 shadow-md shadow-amber-500/10'
                      : 'bg-zinc-900/50 border-zinc-800 hover:bg-zinc-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                        isApprove 
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-800/40' 
                          : isModify 
                          ? 'bg-amber-950 text-amber-400 border-amber-800/40' 
                          : 'bg-red-950 text-red-400 border-red-800/40'
                      }`}>
                        {gc.expectedOutcome}
                      </span>
                      <span className="text-xs font-black text-amber-400 font-mono">
                        ₹{gc.amount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white mt-2">{gc.tag}</div>
                    <p className="text-[11px] text-zinc-300 mt-1 font-sans leading-relaxed">
                      {gc.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>AI Action: <span className="text-white">{gc.aiActionName}</span></span>
                    <span className="text-zinc-500">{gc.riskTier} Risk</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800 gap-4">
            <div className="text-xs text-zinc-300 font-mono">
              Ready to evaluate: <span className="text-amber-400 font-bold">{selectedCase}</span> through Policy Engine v2.4
            </div>

            <button
              onClick={handleRunGoldenCase}
              disabled={isSimulating}
              className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs shadow-lg transition-all ${
                isSimulating
                  ? 'bg-amber-600 text-zinc-950 cursor-not-allowed opacity-80'
                  : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 text-zinc-950 shadow-amber-500/20 hover:scale-[1.02]'
              }`}
            >
              <Play className={`w-4 h-4 fill-current ${isSimulating ? 'animate-spin' : ''}`} />
              <span>{isSimulating ? 'Evaluating Policy Engine...' : 'Run Scenario Flow'}</span>
            </button>
          </div>

          {/* Execution Logs */}
          {executionLogs.length > 0 && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 font-mono text-xs shadow-inner">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider pb-1 border-b border-zinc-900 flex items-center justify-between">
                <span>GOVERNANCE TELEMETRY LOG</span>
                <span className="text-emerald-400 text-[10px]">Deterministic Verified</span>
              </div>

              <div className="space-y-1.5 pt-1">
                {executionLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                    <div>
                      <span className={`font-bold ${log.color}`}>{log.step}</span>
                      <div className="text-[11px] text-zinc-300 font-sans mt-0.5">{log.detail}</div>
                    </div>
                    <span className="text-[10px] text-zinc-500">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 5.7 WHAT-IF POLICY SIMULATOR */}
      {activeTab === 'WHAT_IF_SIMULATOR' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center justify-between border-b border-zinc-850 pb-2">
              <span>5.7 WHAT-IF POLICY SIMULATION PLAYGROUND</span>
              <span className="text-amber-400 text-[10px]">Interactive Demo Mode</span>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              {/* Amount */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400">Amount (₹)</label>
                <select
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-750 rounded-lg p-2 text-white font-mono text-xs"
                >
                  <option value={4999}>₹4,999</option>
                  <option value={8000}>₹8,000</option>
                  <option value={25000}>₹25,000</option>
                  <option value={75000}>₹75,000</option>
                </select>
              </div>

              {/* Risk Tier */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400">Risk Tier</label>
                <select
                  value={simRiskTier}
                  onChange={(e) => setSimRiskTier(e.target.value as RiskTier)}
                  className="w-full bg-zinc-900 border border-zinc-750 rounded-lg p-2 text-white font-mono text-xs"
                >
                  <option value="LOW">LOW Risk</option>
                  <option value="MEDIUM">MEDIUM Risk</option>
                  <option value="HIGH">HIGH Risk</option>
                </select>
              </div>

              {/* Recovery Prob */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400">Recovery Prob (%)</label>
                <select
                  value={simProb}
                  onChange={(e) => setSimProb(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-750 rounded-lg p-2 text-white font-mono text-xs"
                >
                  <option value={82}>82% (High)</option>
                  <option value={68}>68% (Standard)</option>
                  <option value={45}>45% (Below 65% limit)</option>
                </select>
              </div>

              {/* Attempt Count */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400">Attempt Count</label>
                <select
                  value={simAttempts}
                  onChange={(e) => setSimAttempts(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-750 rounded-lg p-2 text-white font-mono text-xs"
                >
                  <option value={1}>Attempt 1 of 3</option>
                  <option value={2}>Attempt 2 of 3</option>
                  <option value={3}>Attempt 3 of 3 (Ceiling)</option>
                </select>
              </div>

              {/* AI Proposed Action */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400">AI Proposed Action</label>
                <select
                  value={simAction}
                  onChange={(e) => setSimAction(e.target.value as InterventionChannel)}
                  className="w-full bg-zinc-900 border border-zinc-750 rounded-lg p-2 text-white font-mono text-xs"
                >
                  <option value="HINGLISH_WHATSAPP_AGENT">WhatsApp Recovery</option>
                  <option value="HINGLISH_VOICE_CALL">Voice Recovery Call</option>
                  <option value="SMART_RETRY_SEQUENCER">Smart Retry</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleRunWhatIfSimulation}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Search className="w-4 h-4" /> Evaluate Against Policy Rules
            </button>
          </div>

          {/* What-If Result Card */}
          {whatIfResult && (
            <div className={`p-4 rounded-xl border space-y-3 ${
              whatIfResult.status === 'APPROVED'
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : whatIfResult.status === 'MODIFIED'
                ? 'bg-amber-950/20 border-amber-500/40'
                : 'bg-red-950/20 border-red-500/40'
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <span className="text-xs font-bold text-white font-mono">POLICY EVALUATION RESULT</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-black font-mono border ${
                  whatIfResult.status === 'APPROVED'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
                    : whatIfResult.status === 'MODIFIED'
                    ? 'bg-amber-950 text-amber-400 border-amber-800/40'
                    : 'bg-red-950 text-red-400 border-red-800/40'
                }`}>
                  {whatIfResult.status}
                </span>
              </div>

              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="text-[10px] font-bold text-zinc-500 uppercase">RULES CHECKED:</div>
                {whatIfResult.ruleChecks?.map((r: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-1 rounded bg-zinc-950/60">
                    <span className="text-zinc-300">{r.ruleName}: {r.description}</span>
                    <span className={`font-bold ${r.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                      {r.passed ? '✓ PASS' : '✗ FAIL'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-zinc-800/80 text-xs">
                <span className="text-zinc-400 font-mono text-[10px]">Outcome Explanation:</span>
                <div className="font-semibold text-white mt-0.5">
                  {whatIfResult.reason}
                </div>
                <div className="text-[11px] text-amber-300 mt-0.5">
                  Next Step: {whatIfResult.nextAction}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
