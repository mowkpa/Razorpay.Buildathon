'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, PhoneCall, Volume2, Play, Pause, UserCheck, ShieldCheck, Sparkles, VolumeX, ArrowDown, Clock, MessageSquare, AlertCircle } from 'lucide-react';
import { TransactionRecord } from '@/lib/types';
import { soundFX } from '@/lib/sound-fx';

interface VoiceAgentSimulatorProps {
  selectedTx?: TransactionRecord | null;
}

export const VoiceAgentSimulator: React.FC<VoiceAgentSimulatorProps> = ({ selectedTx }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);
  const [activeDialogueIndex, setActiveDialogueIndex] = useState<number>(0);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const customerName = selectedTx?.customer.name || 'Aditi Rao';
  const amount = selectedTx?.amount || 75000;

  const cadenceSteps = [
    { label: 'WhatsApp', desc: 'Dispatched 1-Click Pay Link', status: 'UNANSWERED', icon: MessageSquare, color: 'text-amber-400' },
    { label: 'Wait 12 Hours', desc: 'Enforcing DND Quiet Window', status: 'COOLED', icon: Clock, color: 'text-blue-400' },
    { label: 'Voice Escalation', desc: 'AI Phone Call with PTP confirmation', status: 'ACTIVE', icon: Mic, color: 'text-emerald-400' },
  ];

  const dialogues = [
    {
      speaker: 'AI Agent (Priya)',
      role: 'agent',
      text: `Namaste ${customerName} Ji! Main Razorpay smart accounts desk se baat kar rahi hoon. Kya meri baat accounts team se ho rahi hai?`,
      timestamp: '00:04',
      sentiment: 'Polite & Verified',
    },
    {
      speaker: customerName,
      role: 'customer',
      text: `Haan boliyen, WhatsApp par message aaya tha. Invoice ke regarding call hai kya?`,
      timestamp: '00:12',
      sentiment: 'Neutral',
    },
    {
      speaker: 'AI Agent (Priya)',
      role: 'agent',
      text: `Ji bilkul! Aapka quarterly invoice ₹${amount.toLocaleString('en-IN')} due tha. WhatsApp link par update nahi mila tha. Kya aap confirm kar sakte hain kab tak settle ho jayega?`,
      timestamp: '00:22',
      sentiment: 'Clear & Bounded',
    },
    {
      speaker: customerName,
      role: 'customer',
      text: `Humne verify kar liya hai. Kal subah 11 baje tak RTGS se clear ho jayega.`,
      timestamp: '00:31',
      sentiment: 'Promise-To-Pay (PTP) Committed',
    },
    {
      speaker: 'AI Agent (Priya)',
      role: 'agent',
      text: `Bahut shukriya! Maine system me kal ka Promise-To-Pay note kar diya hai. Have a wonderful day!`,
      timestamp: '00:40',
      sentiment: 'Resolved & Logged to Audit',
    }
  ];

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const speakText = (text: string, isAgent: boolean) => {
    if (isVoiceMuted || !synthRef.current) return;
    try {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = isAgent ? 1.15 : 0.95;
      synthRef.current.speak(utterance);
    } catch (e) {}
  };

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      const currentDiag = dialogues[activeDialogueIndex];
      speakText(currentDiag.text, currentDiag.role === 'agent');

      timer = setTimeout(() => {
        setActiveDialogueIndex((prev) => {
          if (prev < dialogues.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            soundFX.playSuccessChime();
            return prev;
          }
        });
      }, 3600);
    } else {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    }
    return () => {
      clearTimeout(timer);
      if (synthRef.current) synthRef.current.cancel();
    };
  }, [isPlaying, activeDialogueIndex]);

  const togglePlay = () => {
    soundFX.playClick();
    if (!isPlaying && activeDialogueIndex === dialogues.length - 1) {
      setActiveDialogueIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col h-full space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Hinglish AI Voice Escalation</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-400 border border-amber-800/30">
                Multi-Channel Cadence
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">Escalated after unfulfilled WhatsApp dunning attempt</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsVoiceMuted(!isVoiceMuted)}
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
            title={isVoiceMuted ? 'Unmute voice synthesis' : 'Mute voice synthesis'}
          >
            {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
          </button>

          <button
            onClick={togglePlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> {activeDialogueIndex === dialogues.length - 1 ? 'Replay Call' : 'Simulate Call'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* MULTI-CHANNEL CADENCE PROGRESSION BAR */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-2">
        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
          <span>ESCALATION CADENCE SEQUENCE</span>
          <span className="text-emerald-400 font-bold">Step 3 of 3 (Voice)</span>
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
          <div className="p-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
            <div className="truncate">
              <div className="text-zinc-400">1. WhatsApp</div>
              <div className="text-amber-400">No response (4h)</div>
            </div>
          </div>

          <div className="p-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <div className="truncate">
              <div className="text-zinc-400">2. Wait 12h</div>
              <div className="text-blue-400">Quiet Window</div>
            </div>
          </div>

          <div className="p-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/50 flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <div className="truncate">
              <div className="text-zinc-300 font-bold">3. AI Voice Call</div>
              <div className="text-emerald-400">PTP Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Waveform Visualizer */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            {isPlaying && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isPlaying ? 'bg-amber-500' : 'bg-zinc-600'}`}></span>
          </span>
          <span className="text-[11px] font-mono text-zinc-300">
            {isPlaying ? 'VOICE CALL LIVE' : 'AUDIO SYNTHESIZER READY'}
          </span>
        </div>

        {/* Dynamic Waveform Bars */}
        <div className="flex items-center gap-1 h-6">
          {[12, 24, 16, 32, 20, 28, 14, 30, 22, 18, 26, 12, 28, 20, 16, 24, 14].map((h, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-300 ${
                isPlaying
                  ? 'bg-gradient-to-t from-amber-500 to-emerald-400 animate-pulse'
                  : 'bg-zinc-700 h-1.5'
              }`}
              style={{
                height: isPlaying ? `${Math.max(6, (h * (i % 3 + 1)) % 28)}px` : '4px',
              }}
            />
          ))}
        </div>

        <span className="text-[10px] font-mono text-zinc-400">
          {dialogues[activeDialogueIndex].timestamp} / 00:40
        </span>
      </div>

      {/* Live Transcript Box */}
      <div className="flex-1 rounded-xl bg-zinc-950/70 border border-zinc-800/80 p-3 space-y-2 overflow-y-auto max-h-[170px]">
        {dialogues.slice(0, activeDialogueIndex + 1).map((d, index) => (
          <div
            key={index}
            className={`p-2 rounded-lg text-xs transition-all ${
              d.role === 'agent'
                ? 'bg-amber-950/30 border border-amber-800/30 text-zinc-200'
                : 'bg-blue-950/30 border border-blue-800/30 text-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between mb-0.5">
              <span className={`font-bold text-[10px] ${d.role === 'agent' ? 'text-amber-400' : 'text-blue-400'}`}>
                {d.speaker}
              </span>
              <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-900 text-zinc-400">
                {d.sentiment}
              </span>
            </div>
            <p className="leading-relaxed text-[11px] text-zinc-300">
              "{d.text}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
