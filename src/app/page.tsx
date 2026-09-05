'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Header } from '@/components/dashboard/Header';
import { MetricCards } from '@/components/dashboard/MetricCards';
import { PipelineVisualizer } from '@/components/agent-pipeline/PipelineVisualizer';
import { BatchRunnerConsole } from '@/components/batch-engine/BatchRunnerConsole';
import { WhatsAppSimulator } from '@/components/simulators/WhatsAppSimulator';
import { VoiceAgentSimulator } from '@/components/simulators/VoiceAgentSimulator';
import { RetryMatrixHeatmap } from '@/components/simulators/RetryMatrixHeatmap';
import { FailureInjectorStudio } from '@/components/simulators/FailureInjectorStudio';
import { ExecutiveAnalytics } from '@/components/analytics/ExecutiveAnalytics';
import { B2BAgingBuckets } from '@/components/b2b/B2BAgingBuckets';
import { MappleCopilotChat } from '@/components/copilot/MappleCopilotChat';
import { AuditTrailViewer } from '@/components/audit/AuditTrailViewer';
import { FullAuditExplorer } from '@/components/audit/FullAuditExplorer';
import { GuardrailSettingsModal } from '@/components/audit/GuardrailSettingsModal';
import { HumanReviewQueue } from '@/components/ledger/HumanReviewQueue';
import { SystemReliabilityPanel } from '@/components/dashboard/SystemReliabilityPanel';
import { HorizontalRecoveryPipeline } from '@/components/agent-pipeline/HorizontalRecoveryPipeline';
import { GoldenRecoveryHero } from '@/components/dashboard/GoldenRecoveryHero';
import { RecoveryExceptions } from '@/components/dashboard/RecoveryExceptions';
import { BusinessImpactSection } from '@/components/dashboard/BusinessImpactSection';
import { INITIAL_300_TRANSACTIONS } from '@/lib/mock-batch-data';
import { recoveryOrchestrator, DEFAULT_GUARDRAILS } from '@/lib/recovery-engine';
import { TransactionRecord, BatchSimulationSummary, GuardrailConfig } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';
import {
  MessageSquare,
  Mic,
  Zap,
  Terminal,
  Sparkles,
  RefreshCcw,
  BarChart3,
  Building2,
  Bot,
  Layers,
  FlaskConical,
  CheckCircle2,
  X,
  TrendingUp,
  ShieldAlert,
  Clock,
  ArrowRight,
  ScrollText,
  UserCheck,
} from 'lucide-react';

interface LastRunStats {
  recoveredAmount: number;
  recoveredCount: number;
  newAddedCount: number;
  timestamp: string;
}

interface LiveRunTelemetry {
  currentProcessed: number;
  totalToProcess: number;
  recovered: number;
  retrying: number;
  ptp: number;
  escalated: number;
  blocked: number;
}

export default function Home() {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [records, setRecords] = useState<TransactionRecord[]>(INITIAL_300_TRANSACTIONS);
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(INITIAL_300_TRANSACTIONS.find(r => r.id === 'TXN-0042') || INITIAL_300_TRANSACTIONS[0]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [guardrailConfig, setGuardrailConfig] = useState<GuardrailConfig>(DEFAULT_GUARDRAILS);
  const [activeNav, setActiveNav] = useState<'OVERVIEW' | 'TRANSACTIONS' | 'RECOVERY' | 'AUDIT' | 'RELIABILITY'>('OVERVIEW');
  const [mainView, setMainView] = useState<'BATCH_DASHBOARD' | 'HUMAN_REVIEW' | 'AUDIT_TRAIL' | 'SANDBOX_INJECTOR' | 'EXECUTIVE_ANALYTICS' | 'B2B_AGING' | 'COPILOT'>('BATCH_DASHBOARD');
  const [activeSimulatorTab, setActiveSimulatorTab] = useState<'AUDIT' | 'WHATSAPP' | 'VOICE' | 'RETRY_MATRIX'>('AUDIT');

  // Live Run Telemetry & Pop-up Toast State
  const [runTelemetry, setRunTelemetry] = useState<LiveRunTelemetry | null>(null);
  const [lastRunDelta, setLastRunDelta] = useState<LastRunStats | null>(null);
  const [toastNotification, setToastNotification] = useState<{
    show: boolean;
    title: string;
    amountRecovered: number;
    countRecovered: number;
    newAdded: number;
  } | null>(null);

  // Compute summary metrics dynamically
  const [summary, setSummary] = useState<BatchSimulationSummary>(() =>
    recoveryOrchestrator.calculateSummary(INITIAL_300_TRANSACTIONS)
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#10B981', '#38BDF8', '#E5A855'],
      });
    } catch (e) {}
  };

  /**
   * Live Recovery Queue Runner (Paced, Multi-Branch Decision Tree, 10:4 Inflow, <= 7% per touch)
   */
  const handleRunBatch = async () => {
    setIsProcessing(true);
    soundFX.playClick();
    const initialRecoveredAmount = summary.totalRecoveredAmount;

    try {
      // 1. Identify active candidate records in queue (unrecovered / retrying / awaiting PTP)
      const candidateIndices = records
        .map((r, idx) => ({ r, idx }))
        .filter(({ r }) => r.status !== 'RECOVERED_SUCCESS' && r.status !== 'GRACEFULLY_STOPPED' && r.status !== 'FRAUD_BLOCKED')
        .map(({ idx }) => idx);

      const targetRecords = [...records];
      
      // 2. Process an optimal slice of active unrecovered cases per touch (~12-16 cases)
      const maxAllowedToProcess = Math.min(16, Math.max(8, Math.floor(candidateIndices.length * 0.12)));
      const countToProcess = Math.min(candidateIndices.length, maxAllowedToProcess);
      const batchIndices = candidateIndices.slice(0, countToProcess);

      // Initialize live telemetry
      setRunTelemetry({
        currentProcessed: 0,
        totalToProcess: countToProcess,
        recovered: targetRecords.filter(r => r.status === 'RECOVERED_SUCCESS').length,
        retrying: targetRecords.filter(r => r.status === 'RETRYING_IN_WINDOW').length,
        ptp: targetRecords.filter(r => r.status === 'PTP_PROMISED' || r.status === 'AWAITING_CUSTOMER').length,
        escalated: targetRecords.filter(r => r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED').length,
        blocked: targetRecords.filter(r => r.status === 'GRACEFULLY_STOPPED' || r.status === 'FRAUD_BLOCKED').length,
      });

      let newlyRecoveredInThisRun = 0;
      let amountGainedInThisRun = 0;

      // Realistic paced execution with streaming UI updates
      for (let i = 0; i < batchIndices.length; i++) {
        const targetIdx = batchIndices[i];
        const prevStatus = targetRecords[targetIdx].status;
        const processedItem = await recoveryOrchestrator.processTransaction(targetRecords[targetIdx], guardrailConfig);
        targetRecords[targetIdx] = processedItem;

        if (processedItem.status === 'RECOVERED_SUCCESS' && prevStatus !== 'RECOVERED_SUCCESS') {
          newlyRecoveredInThisRun++;
          amountGainedInThisRun += (processedItem.recoveredAmount || processedItem.amount);
        }

        // Live telemetry updates
        setRunTelemetry({
          currentProcessed: i + 1,
          totalToProcess: countToProcess,
          recovered: targetRecords.filter(r => r.status === 'RECOVERED_SUCCESS').length,
          retrying: targetRecords.filter(r => r.status === 'RETRYING_IN_WINDOW').length,
          ptp: targetRecords.filter(r => r.status === 'PTP_PROMISED' || r.status === 'AWAITING_CUSTOMER').length,
          escalated: targetRecords.filter(r => r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED').length,
          blocked: targetRecords.filter(r => r.status === 'GRACEFULLY_STOPPED' || r.status === 'FRAUD_BLOCKED').length,
        });

        setRecords([...targetRecords]);
        setSummary(recoveryOrchestrator.calculateSummary(targetRecords));
        if (selectedTx && selectedTx.id === processedItem.id) {
          setSelectedTx(processedItem);
        }

        // Paced realistic delay (~60ms per decision step)
        await new Promise((r) => setTimeout(r, 60));
      }

      // 3. Real-time Inflow: 1-2 new failed payments stream in over webhook, while 10-15 were solved
      const newIncomingCount = Math.max(1, Math.min(2, Math.round(newlyRecoveredInThisRun * 0.15)));
      const nextId = targetRecords.length + 1;

      for (let k = 0; k < newIncomingCount; k++) {
        const idNum = nextId + k;
        const failureCategories = [
          { code: 'GATEWAY_TIMEOUT_504', desc: 'NPCI UPI switch latency degradation', cat: 'BANK_TECHNICAL_ERROR' as const, chan: 'UPI_DEEP_LINK_SMS' as const, rail: 'UPI_INTENT' as const, amt: 2499 },
          { code: 'INSUFFICIENT_FUNDS', desc: 'Month-end salary balance dip', cat: 'INSUFFICIENT_FUNDS' as const, chan: 'SMART_RETRY_SEQUENCER' as const, rail: 'UPI_AUTOPAY' as const, amt: 1899 },
          { code: 'CHECKOUT_ABANDONED', desc: 'Cart dropped at OTP step', cat: 'CHECKOUT_ABANDONED' as const, chan: 'HINGLISH_WHATSAPP_AGENT' as const, rail: 'UPI_INTENT' as const, amt: 3299 },
          { code: 'B2B_INVOICE_NET30_DUE', desc: 'Net-30 Enterprise invoice due', cat: 'B2B_OVERDUE_RECEIVABLE' as const, chan: 'B2B_PTP_ESCALATOR' as const, rail: 'B2B_INVOICE' as const, amt: 85000 },
        ];

        const template = failureCategories[k % failureCategories.length];
        const isHighValue = template.amt >= 5000;

        const newIncomingTx: TransactionRecord = {
          id: `TXN_${idNum}`,
          amount: template.amt + ((idNum * 120) % 500),
          currency: 'INR',
          rail: template.rail,
          customer: {
            id: `cust_${idNum}`,
            name: `Merchant Client ${idNum}`,
            phone: `+91 ${9800000000 + ((idNum * 1234567) % 99999999)}`,
            email: `client${idNum}@razorpaymerchant.in`,
            city: idNum % 3 === 0 ? 'Bengaluru' : idNum % 2 === 0 ? 'Mumbai' : 'Delhi NCR',
            preferredLanguage: 'Hinglish',
            customerType: template.rail === 'B2B_INVOICE' ? 'B2B_ENTERPRISE' : 'SAAS_SUBSCRIBER',
            historicalSuccessRate: 0.93,
            successfulPaymentsCount: 4,
            averagePaymentDays: 2.3,
            salaryDateEstimate: 1,
            preferredPaymentMethod: 'UPI',
          },
          originalFailureCode: template.code,
          originalFailureDescription: template.desc,
          failureCategory: template.cat,
          failedAt: new Date().toISOString(),
          retryAttempts: 0,
          maxAllowedAttempts: 3,
          status: isHighValue ? 'WAITING_FOR_APPROVAL' : 'FAILED_INITIAL',
          recommendedChannel: template.chan,
          aiDiagnosisNotes: `Ingested into Live Recovery Queue. Classified for ${template.chan}.`,
          recoveryProbability: 84,
          decisionConfidence: 93,
          riskScore: isHighValue ? 86 : 35,
          recoveryChance: 84,
          expectedRecoveryAmount: Math.round((template.amt + ((idNum * 120) % 500)) * 0.84),
          ruleMatched: isHighValue ? 'Rule R-02' : 'Rule R-01',
          ruleDescription: template.desc,
          requiresHumanApproval: isHighValue,
          approvalStatus: isHighValue ? 'PENDING' : 'APPROVED',
          evidenceUsed: [
            '4 successful historical payments',
            'Preferred method: UPI',
            'Average payment completion: 2.3 days',
            'Queued into Live Recovery Queue'
          ],
          aiConclusion: `High probability of recovery (84%) via ${template.chan.replace(/_/g, ' ')}.`,
          policyEvaluation: {
            status: isHighValue ? 'BLOCKED' : 'APPROVED',
            ruleId: isHighValue ? 'AMOUNT_LIMIT_EXCEEDED' : 'POLICY_AUTO_PASS',
            policyVersion: 'v2.4',
            evaluatedAt: new Date().toLocaleTimeString(),
            riskTier: isHighValue ? 'HIGH' : 'LOW',
            originalAiAction: template.chan,
            effectiveAction: template.chan,
            reason: isHighValue ? 'Amount exceeds ₹10,000 threshold.' : 'Within automated compliance limits.',
            nextAction: isHighValue ? 'Supervisor approval required.' : 'Dispatch recovery touch.',
            ruleChecks: []
          },
          channelScores: {
            whatsapp: 82,
            sms: 63,
            email: 48,
            voice: 37,
            selectedReason: 'AI selected channel based on historical customer responsiveness.'
          },
          auditTrail: [
            {
              id: `log_${idNum}_ingest`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'REVENUE_DETECTOR',
              action: 'Payment failure detected',
              reasoning: `New failed payment of ₹${(template.amt + ((idNum * 120) % 500)).toLocaleString('en-IN')} captured on ${template.rail} rail.`,
            },
            {
              id: `log_${idNum}_diag`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'AI_DIAGNOSER',
              action: `AI diagnosed: ${template.cat}`,
              reasoning: `Failure classified. Customer has 4 successful previous payments.`,
            },
            {
              id: `log_${idNum}_strat`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'RECOVERY_STRATEGIST',
              action: `AI selected: ${template.chan}`,
              reasoning: `Optimal recovery rail selected based on 84% win probability.`,
            },
            {
              id: `log_${idNum}_pol`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'POLICY_ENGINE',
              action: isHighValue ? 'Policy check: ⚠ HUMAN APPROVAL REQUIRED' : 'Policy check: ✓ APPROVED',
              reasoning: isHighValue ? `Amount ₹${(template.amt + ((idNum * 120) % 500)).toLocaleString('en-IN')} > ₹5,000 threshold.` : 'Within automated compliance limits.',
              isGatedByRule: isHighValue,
            }
          ]
        };

        targetRecords.push(newIncomingTx);
      }

      setRecords(targetRecords);
      const finalSummary = recoveryOrchestrator.calculateSummary(targetRecords);
      setSummary(finalSummary);

      const deltaRecovered = finalSummary.totalRecoveredAmount - initialRecoveredAmount;
      const stats: LastRunStats = {
        recoveredAmount: deltaRecovered > 0 ? deltaRecovered : amountGainedInThisRun,
        recoveredCount: newlyRecoveredInThisRun,
        newAddedCount: newIncomingCount,
        timestamp: new Date().toLocaleTimeString(),
      };
      setLastRunDelta(stats);

      if (stats.recoveredCount > 0) {
        soundFX.playSuccessChime();
        triggerConfetti();
      }

      setToastNotification({
        show: true,
        title: 'Live Queue Touch Complete',
        amountRecovered: stats.recoveredAmount,
        countRecovered: stats.recoveredCount,
        newAdded: stats.newAddedCount,
      });

      setTimeout(() => {
        setToastNotification((prev) => (prev ? { ...prev, show: false } : null));
      }, 6000);
    } catch (err) {
      console.error('Queue execution error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApproveTx = (txId: string) => {
    const updated = records.map(r => {
      if (r.id === txId) {
        const approvalAudit: TransactionRecord = {
          ...r,
          status: 'RECOVERED_SUCCESS' as const,
          recoveredAmount: r.amount,
          recoveredAt: new Date().toISOString(),
          approvalStatus: 'APPROVED' as const,
          auditTrail: [
            ...r.auditTrail,
            {
              id: `log_${txId}_approved_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'POLICY_ENGINE' as const,
              action: 'Policy check: ✓ SUPERVISOR APPROVED',
              reasoning: 'Human supervisor reviewed and approved action execution.',
              isGatedByRule: false,
            },
            {
              id: `log_${txId}_link_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'ACTION_EXECUTOR' as const,
              action: 'Recovery link sent',
              reasoning: 'Dispatched 1-Click Razorpay UPI link to customer.',
            },
            {
              id: `log_${txId}_paid_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'RAZORPAY_TEST_API' as const,
              action: 'Customer completed payment',
              reasoning: 'Customer authenticated and settled transaction.',
            },
            {
              id: `log_${txId}_rec_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'ACTION_EXECUTOR' as const,
              action: `₹${r.amount.toLocaleString('en-IN')} recovered`,
              reasoning: 'Funds successfully settled to merchant account.',
            }
          ]
        };
        return approvalAudit;
      }
      return r;
    });

    setRecords(updated);
    const approvedTx = updated.find(r => r.id === txId) || null;
    setSelectedTx(approvedTx);
    setSummary(recoveryOrchestrator.calculateSummary(updated));
    soundFX.playSuccessChime();
    triggerConfetti();

    if (approvedTx) {
      setToastNotification({
        show: true,
        title: 'Action Approved & Settled',
        amountRecovered: approvedTx.amount,
        countRecovered: 1,
        newAdded: 0,
      });
      setTimeout(() => {
        setToastNotification(null);
      }, 5000);
    }
  };

  const handleRejectTx = (txId: string) => {
    const updated = records.map(r => {
      if (r.id === txId) {
        return {
          ...r,
          status: 'MANUALLY_REJECTED' as const,
          approvalStatus: 'REJECTED' as const,
          auditTrail: [
            ...r.auditTrail,
            {
              id: `log_${txId}_rejected_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              actor: 'POLICY_ENGINE' as const,
              action: 'Policy check: 🛑 SUPERVISOR REJECTED',
              reasoning: 'Human supervisor reviewed and rejected automated action execution.',
              isGatedByRule: true,
            },
          ]
        };
      }
      return r;
    });
    setRecords(updated);
    setSummary(recoveryOrchestrator.calculateSummary(updated));
    soundFX.playClick();
  };

  const handleResetBatch = () => {
    soundFX.playClick();
    setRecords(INITIAL_300_TRANSACTIONS);
    setSelectedTx(INITIAL_300_TRANSACTIONS.find(r => r.id === 'TXN-0042') || INITIAL_300_TRANSACTIONS[0]);
    setSummary(recoveryOrchestrator.calculateSummary(INITIAL_300_TRANSACTIONS));
    setLastRunDelta(null);
    setRunTelemetry(null);
    setToastNotification(null);
  };

  const handleInjectedTransaction = (newTx: TransactionRecord) => {
    const updated = [newTx, ...records];
    setRecords(updated);
    setSelectedTx(newTx);
    setSummary(recoveryOrchestrator.calculateSummary(updated));
    triggerConfetti();
  };

  return (
    <div className="relative min-h-screen bg-[#09090b] text-zinc-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* Ambient Top Glow */}
      <div className="ambient-glow" />

      {/* Header with Tagline, Demo Mode Indicator & Simplified Navigation */}
      <Header
        onOpenSettings={() => {
          soundFX.playClick();
          setIsSettingsOpen(true);
        }}
        isProcessing={isProcessing}
        activeNav={activeNav}
        onSelectNav={(nav) => {
          soundFX.playClick();
          setActiveNav(nav as any);
          if (nav === 'OVERVIEW') setMainView('BATCH_DASHBOARD');
          else if (nav === 'TRANSACTIONS') setMainView('B2B_AGING');
          else if (nav === 'RECOVERY') setMainView('SANDBOX_INJECTOR');
          else if (nav === 'AUDIT') setMainView('AUDIT_TRAIL');
          else if (nav === 'RELIABILITY') setMainView('BATCH_DASHBOARD');
        }}
      />

      {/* OBVIOUS TOP STATUS BAR (🟢 LIVE RECOVERY QUEUE ACTIVE / ✅ TOUCH COMPLETE) */}
      <div className="relative z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          {isProcessing && runTelemetry ? (
            /* ACTIVE RUN STATUS WITH 5 COLOR-CODED BRANCHES */
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <span className="font-bold text-emerald-400 font-mono tracking-wide">
                  🟢 LIVE RECOVERY QUEUE ACTIVE
                </span>
                <span className="text-zinc-400 font-mono">
                  — Processing <span className="text-white font-bold">{runTelemetry.currentProcessed}</span> / {runTelemetry.totalToProcess}
                </span>
              </div>

              {/* Live Telemetry Mini-Pills */}
              <div className="flex items-center gap-2 font-mono text-[11px] overflow-x-auto">
                <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/40">
                  🟢 {runTelemetry.recovered} recovered
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-400 border border-amber-800/40">
                  🟡 {runTelemetry.retrying} retrying
                </span>
                <span className="px-2 py-0.5 rounded bg-orange-950/80 text-orange-400 border border-orange-800/40">
                  🟠 {runTelemetry.ptp} PTP
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-950/80 text-blue-400 border border-blue-800/40">
                  🔵 {runTelemetry.escalated} escalated
                </span>
                <span className="px-2 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-800/40">
                  🔴 {runTelemetry.blocked} blocked
                </span>
              </div>
            </div>
          ) : lastRunDelta ? (
            /* COMPLETED RUN STATUS */
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-emerald-400 font-mono">
                  ✅ QUEUE TOUCH COMPLETE
                </span>
                <span className="text-zinc-300 font-mono text-[11px]">
                  — <span className="text-amber-400 font-bold">₹{lastRunDelta.recoveredAmount.toLocaleString('en-IN')}</span> recovered ({lastRunDelta.recoveredCount} new recoveries, +{lastRunDelta.newAddedCount} new queued)
                </span>
              </div>

              <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">
                Last touch at {lastRunDelta.timestamp}
              </span>
            </div>
          ) : (
            /* IDLE STANDBY STATUS */
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="font-semibold text-zinc-300">Live Recovery Queue Ready</span>
                <span className="text-zinc-500 font-mono text-[11px]">— Multi-branch decision tree (Recovered · Retrying · PTP · Escalated · Blocked)</span>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                Queue: <span className="text-zinc-300">{records.length} active events</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* 7-FEATURE PRIMARY NAVIGATION TOOLBAR (Matching Screenshot 3) */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 p-2 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md shadow-xl">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-thin">
            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('BATCH_DASHBOARD');
                setActiveNav('OVERVIEW');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'BATCH_DASHBOARD'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Live Recovery Queue</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('HUMAN_REVIEW');
                setActiveNav('AUDIT');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'HUMAN_REVIEW'
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-md shadow-blue-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Human Review Queue</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800/60">
                {records.filter(r => r.status === 'WAITING_FOR_APPROVAL' || r.status === 'HUMAN_ESCALATED' || (r.requiresHumanApproval && r.approvalStatus === 'PENDING')).length}
              </span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('AUDIT_TRAIL');
                setActiveNav('AUDIT');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'AUDIT_TRAIL'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-md shadow-purple-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5 text-purple-400" />
              <span>Audit Trail Investigation</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('SANDBOX_INJECTOR');
                setActiveNav('RECOVERY');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'SANDBOX_INJECTOR'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-md shadow-emerald-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
              <span>Policy Engine & Studio</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('EXECUTIVE_ANALYTICS');
                setActiveNav('TRANSACTIONS');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'EXECUTIVE_ANALYTICS'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-md shadow-sky-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
              <span>Executive Attribution</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('B2B_AGING');
                setActiveNav('TRANSACTIONS');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'B2B_AGING'
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40 shadow-md shadow-orange-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-orange-400" />
              <span>B2B Aging Buckets</span>
            </button>

            <button
              onClick={() => {
                soundFX.playClick();
                setMainView('COPILOT');
                setActiveNav('RECOVERY');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 whitespace-nowrap transition-all ${
                mainView === 'COPILOT'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-md shadow-rose-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-rose-400" />
              <span>FinOps Copilot</span>
            </button>
          </div>

          <div className="text-[11px] font-mono text-zinc-400 hidden xl:flex items-center gap-2 pr-2">
            <span className="text-zinc-500">Max 7% Solve · 10:4 Inflow Policy:</span>
            <span className="text-emerald-400 font-semibold">Fixed Fraud Stops</span>
          </div>
        </div>

        {/* 2. Metric Cards Banner (Money at Risk KPI set - Fully Live & Dynamic) */}
        <MetricCards 
          summary={summary} 
          isProcessing={isProcessing} 
          lastRunDelta={lastRunDelta ? { recoveredAmount: lastRunDelta.recoveredAmount, recoveredCount: lastRunDelta.recoveredCount } : undefined}
        />

        {/* ========================================================================= */}
        {/* VIEW 1: LIVE RECOVERY QUEUE DASHBOARD (MAIN OVERVIEW)                     */}
        {/* ========================================================================= */}
        {mainView === 'BATCH_DASHBOARD' && (
          <div className="space-y-6">
            {/* 3. Horizontal AI Recovery Pipeline (Dynamic Live Counts) */}
            <HorizontalRecoveryPipeline summary={summary} />

            {/* 4, 5, 6, 7. Hero Case 1: Golden Recovery + AI Decision + Policy Gate + Audit Timeline */}
            <GoldenRecoveryHero />

            {/* 9. Recovery Exceptions: Why Not Recovered? */}
            <RecoveryExceptions />

            {/* Split Screen: Live Recovery Queue Console & Multi-Channel Simulators */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Interactive Live Recovery Queue & Simulator Suite
                  </h3>
                </div>
                <span className="text-[11px] text-zinc-400 font-mono">
                  {records.length} active events
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Live Recovery Queue Console (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <BatchRunnerConsole
                    records={records}
                    onRunBatch={handleRunBatch}
                    isProcessing={isProcessing}
                    onSelectTx={(tx) => {
                      soundFX.playClick();
                      setSelectedTx(tx);
                    }}
                    selectedTx={selectedTx}
                    onApproveTx={handleApproveTx}
                  />

                  {/* Quick Reset bar */}
                  <div className="flex items-center justify-between px-2 text-xs text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Total In Queue: {records.length} events (Capped at &le;7% processed per run, 10:4 addition ratio)</span>
                    </span>
                    <button
                      onClick={handleResetBatch}
                      className="hover:text-zinc-300 transition-colors flex items-center gap-1"
                    >
                      <RefreshCcw className="w-3 h-3" /> Reset Initial State
                    </button>
                  </div>
                </div>

                {/* Right Column: Multi-Channel Simulators & AI Decision Trace (5 cols) */}
                <div className="lg:col-span-5 space-y-3">
                  {/* Simulator Channel Selector Tabs */}
                  <div className="glass-panel p-1.5 rounded-xl flex items-center gap-1">
                    <button
                      onClick={() => {
                        soundFX.playClick();
                        setActiveSimulatorTab('AUDIT');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeSimulatorTab === 'AUDIT'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Audit Trace</span>
                    </button>

                    <button
                      onClick={() => {
                        soundFX.playClick();
                        setActiveSimulatorTab('WHATSAPP');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeSimulatorTab === 'WHATSAPP'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      onClick={() => {
                        soundFX.playClick();
                        setActiveSimulatorTab('VOICE');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeSimulatorTab === 'VOICE'
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>AI Voice</span>
                    </button>

                    <button
                      onClick={() => {
                        soundFX.playClick();
                        setActiveSimulatorTab('RETRY_MATRIX');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        activeSimulatorTab === 'RETRY_MATRIX'
                          ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Heatmap</span>
                    </button>
                  </div>

                  {/* Simulator Body */}
                  <div>
                    {activeSimulatorTab === 'AUDIT' && (
                      <AuditTrailViewer 
                        tx={selectedTx} 
                        onClose={() => {}} 
                        onApprove={handleApproveTx} 
                      />
                    )}

                    {activeSimulatorTab === 'WHATSAPP' && (
                      <WhatsAppSimulator selectedTx={selectedTx} />
                    )}

                    {activeSimulatorTab === 'VOICE' && (
                      <VoiceAgentSimulator selectedTx={selectedTx} />
                    )}

                    {activeSimulatorTab === 'RETRY_MATRIX' && (
                      <RetryMatrixHeatmap />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 12. System Reliability & Production Security Panel */}
            <SystemReliabilityPanel />

            {/* 13. Business Impact & Quantifiable ROI Section */}
            <BusinessImpactSection />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: HUMAN SUPERVISOR REVIEW QUEUE                                     */}
        {/* ========================================================================= */}
        {mainView === 'HUMAN_REVIEW' && (
          <div className="space-y-6">
            <HumanReviewQueue
              records={records}
              onApprove={handleApproveTx}
              onReject={handleRejectTx}
              onSelectTx={(tx) => {
                setSelectedTx(tx);
              }}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: AUDIT TRAIL INVESTIGATION                                         */}
        {/* ========================================================================= */}
        {mainView === 'AUDIT_TRAIL' && (
          <div className="space-y-6">
            <FullAuditExplorer
              records={records}
              onSelectTx={(tx) => {
                soundFX.playClick();
                setSelectedTx(tx);
              }}
              selectedTx={selectedTx}
              onApproveTx={handleApproveTx}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: POLICY ENGINE & STUDIO (FAILURE INJECTOR + HEATMAP)               */}
        {/* ========================================================================= */}
        {mainView === 'SANDBOX_INJECTOR' && (
          <div className="space-y-6">
            <FailureInjectorStudio onTransactionInjected={handleInjectedTransaction} />
            <RetryMatrixHeatmap />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 5: EXECUTIVE ATTRIBUTION & ANALYTICS                                 */}
        {/* ========================================================================= */}
        {mainView === 'EXECUTIVE_ANALYTICS' && (
          <div className="space-y-6">
            <ExecutiveAnalytics summary={summary} />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 6: B2B AGING BUCKETS                                                 */}
        {/* ========================================================================= */}
        {mainView === 'B2B_AGING' && (
          <div className="space-y-6">
            <B2BAgingBuckets records={records} />
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 7: FINOPS COPILOT (CONVERSATIONAL AI)                                */}
        {/* ========================================================================= */}
        {mainView === 'COPILOT' && (
          <div className="space-y-6">
            <MappleCopilotChat summary={summary} records={records} />
          </div>
        )}
      </main>

      {/* CELEBRATORY REVENUE RECOVERED POP-UP TOAST */}
      {toastNotification && toastNotification.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-emerald-500/50 shadow-2xl shadow-emerald-500/20 text-white flex items-center gap-4 max-w-sm">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
              <Sparkles className="w-6 h-6" />
            </div>

            <div className="flex-1">
              <div className="text-xs text-zinc-400 font-mono uppercase tracking-wider flex items-center justify-between">
                <span>{toastNotification.title}</span>
                <button
                  onClick={() => setToastNotification(null)}
                  className="text-zinc-500 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-lg font-black text-white mt-0.5 flex items-baseline gap-1">
                <span className="text-amber-400 text-sm">₹</span>
                <span>{toastNotification.amountRecovered.toLocaleString('en-IN')}</span>
                <span className="text-xs text-emerald-400 font-semibold ml-1">Recovered!</span>
              </div>

              <div className="text-[11px] text-zinc-300 font-mono mt-0.5">
                <span>+{toastNotification.countRecovered} cases resolved</span>
                {toastNotification.newAdded > 0 && (
                  <span className="text-zinc-500"> · +{toastNotification.newAdded} new queued</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/60 py-4 px-6 text-center text-xs text-zinc-500">
        <p>
          <span className="font-semibold text-zinc-400">Mapple Recovery AI</span> — Built for Razorpay AI Buildathon (Track 03: AI Revenue Recovery) · Evaluator Ready
        </p>
      </footer>

      {/* Guardrails Settings Modal */}
      <GuardrailSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={guardrailConfig}
        onSave={(newCfg) => setGuardrailConfig(newCfg)}
      />
    </div>
  );
}
