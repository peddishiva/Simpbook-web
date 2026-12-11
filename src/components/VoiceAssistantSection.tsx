import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, CheckCircle2, RotateCcw } from 'lucide-react';
import { VoiceWaveform } from './VoiceWaveform';

interface VoiceScenario {
  id: string;
  languageTag: string;
  spoken: string;
  reply: string;
  customer: string;
  type: 'Udhaar Given' | 'Payment Received';
  amount: string;
  previousBalance: string;
  newBalance: string;
}

const VOICE_SCENARIOS: VoiceScenario[] = [
  {
    id: 'hi-udhaar',
    languageTag: 'Hindi / Hinglish',
    spoken: '“Ravi ke khate mein 500 rupaye udhaar add karo.”',
    reply: '“₹500 udhaar Ravi Verma ke khate mein add ho gaya. Balance: ₹1,250 → ₹1,750.”',
    customer: 'Ravi Verma',
    type: 'Udhaar Given',
    amount: '₹500',
    previousBalance: '₹1,250',
    newBalance: '₹1,750 Due',
  },
  {
    id: 'en-payment',
    languageTag: 'English',
    spoken: '“Priya Hardware paid 850 rupees in cash today.”',
    reply: '“Recorded ₹850 payment for Priya Hardware. Balance: ₹850 → ₹0 Settled.”',
    customer: 'Priya Hardware',
    type: 'Payment Received',
    amount: '₹850',
    previousBalance: '₹850',
    newBalance: '₹0 Settled',
  },
  {
    id: 'te-udhaar',
    languageTag: 'తెలుగు (Telugu)',
    spoken: '“అనిత ఖాతాలో 350 రూపాయలు బాకీ రాయండి.”',
    reply: '“అనిత రావు ఖాతాలో ₹350 బాకీ నమోదు చేయబడింది. బాకీ: ₹4,200 → ₹4,550.”',
    customer: 'Anitha Rao',
    type: 'Udhaar Given',
    amount: '₹350',
    previousBalance: '₹4,200',
    newBalance: '₹4,550 Due',
  },
  {
    id: 'hi-payment',
    languageTag: 'Hindi / Hinglish',
    spoken: '“Kiran Dairy ka 1,150 rupaye payment jama karo.”',
    reply: '“₹1,150 payment Kiran Dairy ke khate mein jama ho gaya. Balance: ₹2,150 → ₹1,000.”',
    customer: 'Kiran Dairy',
    type: 'Payment Received',
    amount: '₹1,150',
    previousBalance: '₹2,150',
    newBalance: '₹1,000 Due',
  },
];

type AssistantPhase = 'idle' | 'listening' | 'parsing' | 'saved';

export function VoiceAssistantSection() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState<AssistantPhase>('saved');
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    return clearTimers;
  }, []);

  const runVoiceSequence = (nextIdx: number) => {
    clearTimers();
    setScenarioIdx(nextIdx);
    setPhase('listening');
    timersRef.current.push(setTimeout(() => setPhase('parsing'), 1100));
    timersRef.current.push(setTimeout(() => setPhase('saved'), 1900));
  };

  const scenario = VOICE_SCENARIOS[scenarioIdx] ?? VOICE_SCENARIOS[0];
  const isPayment = scenario.type === 'Payment Received';

  return (
    <section
      id="voice"
      className="relative overflow-hidden bg-[#090A0D] text-[#F5F5F7] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-6 lg:px-8">
        {/* Centered Monumental Header */}
        <div className="mx-auto max-w-3xl text-center" data-story-reveal>
          <p className="text-[13px] font-medium text-[#2997FF]">
            Voice-Powered Bookkeeping
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.04em] text-white">
            Just say it.
            <br />
            Simpbook writes it down.
          </h2>
          <p className="mx-auto mt-6 max-w-[54ch] text-[17px] sm:text-[19px] leading-[1.52] text-[#A1A1A6]">
            Select a preset sample phrase below to preview how Simpbook is designed to parse
            spoken shop entries. This interactive web demo uses preset examples — no microphone
            audio is recorded.
          </p>
        </div>

        {/* Interactive Voice Studio */}
        <div className="mt-14 sm:mt-16" data-story-reveal>
          {/* Phrase Selector Row */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {VOICE_SCENARIOS.map((item, idx) => {
              const isSelected = idx === scenarioIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => runVoiceSequence(idx)}
                  className={`min-h-[38px] rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997FF] cursor-pointer ${
                    isSelected
                      ? 'bg-[#F5F5F7] text-[#090A0D]'
                      : 'bg-white/[0.08] text-[#C7C7CC] hover:bg-white/[0.14] hover:text-white'
                  }`}
                >
                  {item.languageTag} · {item.amount}
                </button>
              );
            })}
          </div>

          {/* Center Acoustic Stage */}
          <div className="mt-10 rounded-[32px] border border-white/[0.1] bg-[#111318] p-7 sm:p-12">
            <div className="flex flex-col items-center text-center">
              {/* Interactive Microphone Button */}
              <button
                type="button"
                onClick={() => runVoiceSequence(scenarioIdx)}
                aria-label="Replay voice bookkeeping demonstration"
                className="group relative flex h-20 w-20 items-center justify-center rounded-full bg-[#2997FF] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2997FF] cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -inset-3 rounded-full border border-[#2997FF]/35 transition-all duration-500 ${
                    phase === 'listening' ? 'scale-115 opacity-100' : 'scale-100 opacity-30'
                  }`}
                />
                <Mic className="h-8 w-8" strokeWidth={2} />
              </button>

              <div className="mt-6 flex items-center gap-3">
                <VoiceWaveform active={phase === 'listening'} barCount={16} tone="light" />
              </div>

              <p
                aria-live="polite"
                className="mt-4 text-xs font-medium tracking-wide text-[#A1A1A6]"
              >
                {phase === 'listening'
                  ? `Previewing sample phrase (${scenario.languageTag})…`
                  : phase === 'parsing'
                    ? 'Simulating customer, type, and amount extraction…'
                    : 'Simulated preview · Sample entry parsed'}
              </p>

              {/* Monumental Spoken Quote */}
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={scenario.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="mt-5 max-w-2xl font-display text-[clamp(1.35rem,2.8vw,2.15rem)] font-semibold leading-[1.25] tracking-[-0.02em] text-white"
                >
                  {scenario.spoken}
                </motion.blockquote>
              </AnimatePresence>
            </div>

            {/* Structured Extraction Readout */}
            <div className="mt-10 border-t border-white/[0.1] pt-8">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#A1A1A6]">Customer</p>
                  <p className="mt-1.5 text-base font-semibold text-white">
                    {phase === 'listening' ? 'Detecting…' : scenario.customer}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A1A1A6]">Transaction</p>
                  <p
                    className={`mt-1.5 text-base font-semibold ${
                      phase === 'listening'
                        ? 'text-[#A1A1A6]'
                        : isPayment
                          ? 'text-[#2997FF]'
                          : 'text-[#FBBF24]'
                    }`}
                  >
                    {phase === 'listening' ? '—' : scenario.type}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A1A1A6]">Amount</p>
                  <p className="mt-1.5 font-mono-num text-base font-semibold text-white">
                    {phase === 'listening' ? '—' : scenario.amount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A1A1A6]">Balance Change</p>
                  <p className="mt-1.5 font-mono-num text-base font-semibold text-white">
                    {phase === 'saved'
                      ? `${scenario.previousBalance} → ${scenario.newBalance}`
                      : 'Updating…'}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/[0.04] px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                      phase === 'saved' ? 'text-[#2997FF]' : 'text-[#A1A1A6]'
                    }`}
                  />
                  <p className="text-sm text-[#E5E5EA]">
                    {phase === 'saved'
                      ? scenario.reply
                      : 'Previewing how Simpbook confirms a parsed sample entry.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => runVoiceSequence(scenarioIdx)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-[#2997FF] hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997FF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay sample</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
