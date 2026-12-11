import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  ArrowUpRight,
  Check,
  RotateCcw,
  Search,
  ChevronRight,
} from 'lucide-react';
import { AndroidMockup } from './AndroidMockup';
import { VoiceWaveform } from './VoiceWaveform';

const LazyHeroPhone3D = lazy(() =>
  import('./three/HeroPhone3D').then((m) => ({ default: m.HeroPhone3D }))
);

interface HeroSectionProps {
  isDark: boolean;
}

type VoiceStage = 'listening' | 'confirming' | 'recorded';

const STAGE_STEPS: Array<{ id: VoiceStage; label: string; caption: string }> = [
  {
    id: 'listening',
    label: 'Listening',
    caption: 'Sample phrase: “Ravi ke khate mein 500 rupaye udhaar add karo.”',
  },
  {
    id: 'confirming',
    label: 'Parsing',
    caption: 'Simulating parse: Ravi Verma · ₹500 Udhaar Given…',
  },
  {
    id: 'recorded',
    label: 'Previewed',
    caption: '“₹500 udhaar Ravi ke khate mein add kar diya.” · Sample balance ₹1,750',
  },
];

export function HeroSection({ isDark }: HeroSectionProps) {
  const [stage, setStage] = useState<VoiceStage>('listening');
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    if (!autoAdvance) return;
    let timer1: ReturnType<typeof setTimeout> | undefined;
    let timer2: ReturnType<typeof setTimeout> | undefined;

    if (stage === 'listening') {
      timer1 = setTimeout(() => setStage('confirming'), 2200);
    } else if (stage === 'confirming') {
      timer2 = setTimeout(() => setStage('recorded'), 1600);
    }

    return () => {
      if (timer1) clearTimeout(timer1);
      if (timer2) clearTimeout(timer2);
    };
  }, [stage, replayCount, autoAdvance]);

  const raviBalance = stage === 'recorded' ? 1750 : 1250;
  const totalReceive = stage === 'recorded' ? 25350 : 24850;
  const todayUdhaar = stage === 'recorded' ? 2450 : 1950;
  const currentStageMeta = STAGE_STEPS.find((s) => s.id === stage) ?? STAGE_STEPS[0];

  const replayVoiceDemo = () => {
    setAutoAdvance(true);
    setStage('listening');
    setReplayCount((c) => c + 1);
  };

  const selectStageManually = (nextStage: VoiceStage) => {
    setAutoAdvance(false);
    setStage(nextStage);
  };

  // Clean, unobstructed hardware fallback when WebGL is unavailable
  const phoneFallback = (
    <div className="flex w-full justify-center py-4">
      <AndroidMockup time="11:24">
        <div className="border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#12141A] px-4 pt-3 pb-3.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                Lakshmi General Store
              </p>
              <h2 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                Customer Ledger
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#86868B]">
              EN · हिं · తె
            </span>
          </div>

          <div className="mt-3 rounded-2xl bg-[#111214] dark:bg-[#1C1F26] p-3.5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-white/65">Total to receive</p>
                <p className="font-mono-num text-xl font-semibold tracking-tight">
                  ₹{totalReceive.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-white/65">Today</p>
                <p className="font-mono-num text-xs font-medium text-[#66B2FF]">
                  +₹3,400 In · ₹{todayUdhaar.toLocaleString('en-IN')} Udhaar
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-2 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#171920] px-3 py-1.5 text-xs text-[#6E6E73] dark:text-[#86868B]">
            <Search className="h-3.5 w-3.5" />
            <span>Search 42 sample customers...</span>
          </div>
        </div>

        <div className="flex-1 divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden px-4">
          <div
            className={`flex items-center justify-between py-2.5 transition-colors duration-200 ${
              stage === 'recorded'
                ? 'bg-[#0066CC]/[0.07] dark:bg-[#2997FF]/[0.12] -mx-2 px-2 rounded-xl'
                : ''
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                  Ravi Verma
                </p>
                {stage === 'recorded' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#0066CC] dark:text-[#2997FF]">
                    <Check className="h-3 w-3" />
                    Updated
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                {stage === 'recorded' ? 'Just now · Voice (+₹500)' : 'Today · 10:15 AM'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono-num text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                ₹{raviBalance.toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                Udhaar due
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                Anitha Rao
              </p>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">Today · 09:40 AM</p>
            </div>
            <div className="text-right">
              <p className="font-mono-num text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                ₹4,200
              </p>
              <p className="text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                Udhaar due
              </p>
            </div>
          </div>
        </div>

        <div className="mx-3 mb-3 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#171920] p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black">
                <Mic className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-[#111214] dark:text-[#F5F5F7]">
                  {stage === 'listening'
                    ? '“Ravi ke khate mein 500…”'
                    : stage === 'confirming'
                      ? 'Parsing: Ravi · ₹500 Udhaar'
                      : '“₹500 udhaar add kar diya”'}
                </p>
                <p className="text-[10px] text-[#6E6E73] dark:text-[#86868B]">
                  {stage === 'recorded'
                    ? 'Sample updated · Ravi Verma'
                    : stage === 'confirming'
                      ? 'Confirming sample entry…'
                      : 'Simulated voice preview'}
                </p>
              </div>
            </div>
            <div className="shrink-0">
              {stage === 'recorded' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0066CC] dark:text-[#2997FF]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  ₹500
                </span>
              ) : (
                <VoiceWaveform active={stage === 'listening'} barCount={6} />
              )}
            </div>
          </div>
        </div>
      </AndroidMockup>
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-white dark:bg-black pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28 transition-colors duration-200">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
        {/* Centered Monumental Typography */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="text-[13px] sm:text-sm font-medium tracking-[-0.01em] text-[#0066CC] dark:text-[#2997FF]">
            Simpbook · Digital Bookkeeping for Android
          </p>

          <h1 className="mt-3 font-display text-[clamp(2.45rem,6vw,4.9rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#111214] dark:text-[#F5F5F7]">
            Your business ledger.
            <br />
            Spoken into order.
          </h1>

          <p className="mx-auto mt-4 sm:mt-5 max-w-[54ch] text-[16px] sm:text-[19px] leading-[1.48] tracking-[-0.01em] text-[#6E6E73] dark:text-[#A1A1A6]">
            Track udhaar, record payments, and manage customer accounts effortlessly in
            English, Telugu, and Hindi — just speak naturally or tap.
          </p>

          {/* Clean Apple-Style Action Pair */}
          <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-7">
            <a
              href="#showcase"
              className="inline-flex h-11 sm:h-12 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-7 text-[15px] font-medium tracking-[-0.01em] text-white dark:text-black transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] whitespace-nowrap shrink-0"
            >
              Explore Simpbook
            </a>

            <a
              href="#coming-soon"
              className="group inline-flex items-center gap-1 text-[16px] font-medium tracking-[-0.01em] text-[#0066CC] dark:text-[#2997FF] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] whitespace-nowrap shrink-0"
            >
              <span>Android V1 Coming Soon</span>
              <ChevronRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </div>
        </motion.div>

        {/* Unobstructed Flagship 3D Smartphone Centerpiece */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto mt-5 sm:mt-6 max-w-[680px]"
        >
          {/* Subtle studio floor radial wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-6 h-40 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0)_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(41,151,255,0.12)_0%,rgba(41,151,255,0)_72%)]"
          />

          <Suspense fallback={phoneFallback}>
            <LazyHeroPhone3D stage={stage} isDark={isDark} fallback={phoneFallback} />
          </Suspense>

          {/* Whisper-Quiet Interactive Voice Stage Bar */}
          <div className="mx-auto mt-2 max-w-xl text-center">
            <div
              aria-live="polite"
              className="flex items-center justify-center gap-3 text-sm text-[#111214] dark:text-[#F5F5F7]"
            >
              <VoiceWaveform active={stage === 'listening'} barCount={6} className="shrink-0" />
              <p className="font-medium tracking-[-0.01em] leading-snug">
                {currentStageMeta.caption}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <div
                role="tablist"
                aria-label="Live hero screen stage"
                className="inline-flex items-center rounded-full bg-[#F5F5F7] dark:bg-[#14161C] p-1 border border-black/[0.06] dark:border-white/[0.08]"
              >
                {STAGE_STEPS.map((item, idx) => {
                  const active = stage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectStageManually(item.id)}
                      className={`rounded-full px-3 sm:px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#23262F] text-[#111214] dark:text-[#F5F5F7] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      <span className="hidden sm:inline">0{idx + 1} · </span>
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={replayVoiceDemo}
                aria-label="Replay voice demo"
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
            </div>

            <p className="mt-3 text-[11px] text-[#6E6E73] dark:text-[#86868B]">
              Move pointer or drag to tilt in 3D · Simulated sample preview
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
