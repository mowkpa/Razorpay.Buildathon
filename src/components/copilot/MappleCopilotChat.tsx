'use client';

import React, { useState } from 'react';
import { Bot, Send, Sparkles, User, Zap, ShieldCheck, TrendingUp, IndianRupee, ArrowRight } from 'lucide-react';
import { BatchSimulationSummary, TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface MappleCopilotChatProps {
  summary: BatchSimulationSummary;
  records: TransactionRecord[];
}

interface ChatMessage {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  timestamp: string;
  tags?: string[];
  metrics?: { label: string; val: string }[];
}

export const MappleCopilotChat: React.FC<MappleCopilotChatProps> = ({ summary, records }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_init',
      sender: 'AI',
      text: 'Namaste! I am your autonomous FinOps Copilot. You can ask me anything about active recovery workflows, RBI compliance guardrails, bank success probabilities, or specific transaction audits.',
      timestamp: 'Just now',
      tags: ['Autonomous AI', 'FinOps Intelligence'],
    }
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const suggestedPrompts = [
    "Why was tx_fraud_401 halted?",
    "Show recovery rate for HDFC vs SBI",
    "How does Mapple ensure RBI compliance?",
    "What is the total revenue recovered so far?",
  ];

  const handleSendMessage = (userQuery: string) => {
    if (!userQuery.trim()) return;
    soundFX.playClick();

    const newMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'USER',
      text: userQuery,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      let botReply: ChatMessage;
      const queryLower = userQuery.toLowerCase();

      if (queryLower.includes('fraud') || queryLower.includes('tx_fraud_401') || queryLower.includes('halt')) {
        botReply = {
          id: `msg_bot_${Date.now()}`,
          sender: 'AI',
          text: `Transaction tx_fraud_401 was halted by our Fraud Velocity Circuit Breaker. The system detected 8 rapid card attempts in under 5 minutes from disposable domains. To prevent chargeback fines and protect your Razorpay merchant dispute ratio, all dunning touches were gracefully terminated.`,
          timestamp: 'Just now',
          tags: ['Defense Shield', 'Circuit Breaker Active'],
          metrics: [
            { label: 'Dispute Fee Saved', val: '₹500 / attempt' },
            { label: 'Risk Score', val: '98% Malicious' },
          ]
        };
      } else if (queryLower.includes('hdfc') || queryLower.includes('sbi') || queryLower.includes('bank')) {
        botReply = {
          id: `msg_bot_${Date.now()}`,
          sender: 'AI',
          text: `Based on our Smart Retry Matrix, HDFC Bank exhibits a 98.4% uptime with peak success between 08:00 - 10:30 AM. SBI UPI experiences intermittent evening degradation (92.1% base rate), so Mapple automatically shifts SBI mandate retries to the early morning clearing window, boosting success to 95.8%.`,
          timestamp: 'Just now',
          tags: ['Bank Matrix', 'Smart Timing'],
          metrics: [
            { label: 'HDFC Uptime', val: '98.4%' },
            { label: 'SBI Morning Boost', val: '+3.7%' },
          ]
        };
      } else if (queryLower.includes('rbi') || queryLower.includes('compliance') || queryLower.includes('guardrail')) {
        botReply = {
          id: `msg_bot_${Date.now()}`,
          sender: 'AI',
          text: `Mapple enforces 4 strict compliance pillars: (1) Maximum ceiling of 3 dunning touches per cycle. (2) Mandatory 24-hour cooling off between messages. (3) Do-Not-Disturb (DND) quiet hours between 9:00 PM and 9:00 AM IST. (4) Full cryptographic audit ledger for every AI decision.`,
          timestamp: 'Just now',
          tags: ['RBI Compliant', 'DPDP Act Protected'],
        };
      } else if (queryLower.includes('revenue') || queryLower.includes('total') || queryLower.includes('recovered')) {
        botReply = {
          id: `msg_bot_${Date.now()}`,
          sender: 'AI',
          text: `Across the active 55-record batch, Mapple has recovered ₹${summary.totalRecoveredAmount.toLocaleString('en-IN')} out of ₹${summary.totalAtRiskAmount.toLocaleString('en-IN')} at-risk volume, achieving a ${summary.recoveryRatePercent}% net recovery rate with 0 spam penalties.`,
          timestamp: 'Just now',
          tags: ['Batch ROI', 'Live Metrics'],
          metrics: [
            { label: 'Recovered Revenue', val: `₹${summary.totalRecoveredAmount.toLocaleString('en-IN')}` },
            { label: 'Recovery Rate', val: `${summary.recoveryRatePercent}%` },
          ]
        };
      } else {
        botReply = {
          id: `msg_bot_${Date.now()}`,
          sender: 'AI',
          text: `I analyzed your query against the current dunning telemetry. Mapple's multi-channel engine is actively monitoring 55 transactions, routing failed payments across Smart Mandate Retries, 1-Click UPI Links, and Hinglish WhatsApp recovery.`,
          timestamp: 'Just now',
          tags: ['Autonomous Agent', 'Continuous Monitoring'],
        };
      }

      setMessages((prev) => [...prev, botReply]);
      setIsTyping(false);
      soundFX.playSuccessChime();
    }, 700);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Mapple FinOps Copilot</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-400 border border-indigo-800/30">
                Natural Language
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">Ask questions about dunning telemetry, audits, and ROI</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3 py-3 max-h-[290px] pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'AI' && (
              <div className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 flex-shrink-0 text-[10px] font-bold">
                M
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                m.sender === 'USER'
                  ? 'bg-amber-500/10 border border-amber-500/30 text-zinc-200 rounded-tr-sm'
                  : 'bg-zinc-950/80 border border-zinc-800/90 text-zinc-300 rounded-tl-sm space-y-2'
              }`}
            >
              <p>{m.text}</p>

              {/* Tag Pills */}
              {m.tags && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {m.tags.map((t) => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-indigo-400 font-mono">
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {/* Metric Cards if present */}
              {m.metrics && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {m.metrics.map((met) => (
                    <div key={met.label} className="p-2 rounded-lg bg-zinc-900/90 border border-zinc-800">
                      <div className="text-[10px] text-zinc-500">{met.label}</div>
                      <div className="text-xs font-bold text-white mt-0.5">{met.val}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {m.sender === 'USER' && (
              <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 text-[10px]">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            <span>Mapple Copilot is analyzing telemetry...</span>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="pt-2 pb-1 flex items-center gap-1.5 overflow-x-auto">
        {suggestedPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSendMessage(prompt)}
            className="text-[10px] whitespace-nowrap px-2.5 py-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="mt-2 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask Mapple Copilot anything about recovery..."
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
