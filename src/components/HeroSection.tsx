import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  RotateCcw,
  Search,
  ChevronRight,
  CloudCheck,
} from 'lucide-react';
import { AndroidMockup } from './AndroidMockup';
import { VoiceWaveform } from './VoiceWaveform';

const LazyHeroPhone3D = lazy(() =>
  import('./three/HeroPhone3D').then((m) => ({ default: m.HeroPhone3D }))
);

interface HeroSectionProps {
  isDark: boolean;
  onOpenEarlyAccess: () => void;
}

type VoiceStage = 'listening' | 'confirming' | 'recorded';

export function HeroSection({ isDark, onOpenEarlyAccess }: HeroSectionProps) {
  const [stage, setStage] = useState<VoiceStage>('listening');
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    let timer1: ReturnType<typeof setTimeout> | undefined;
    let timer2: ReturnType<typeof setTimeout> | undefined;

    if (stage === 'listening') {
      timer1 = setTimeout(() => setStage('confirming'), 1900);
    } else if (stage === 'confirming') {
      timer2 = setTimeout(() => setStage('recorded'), 1500);
    }

    return () => {
      if (timer1) clearTimeout(timer1);
      if (timer2) clearTimeout(timer2);
    };
  }, [stage, replayCount]);

  const raviBalance = stage === 'recorded' ? 1750 : 1250;
  const totalReceive = stage === 'recorded' ? 25350 : 24850;
  const todayUdhaar = stage === 'recorded' ? 2450 : 1950;

  const replayVoiceDemo = () => {
    setStage('listening');
    setReplayCount((c) => c + 1);
  };

  const phoneFallback = (
    <div className="relative flex w-full justify-center">
      {/* Floating Card Top-Left: Recent Payment Activity */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="hidden sm:block absolute -left-2 top-12 z-20 w-56 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-3.5 shadow-[0_12px_30px_-10px_rgba(24,26,23,0.14)] dark:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-center justify-between text-xs text-[#6E736A] dark:text-[#8B9186]">
          <span>Recent Payment</span>
          <span>11:18 AM</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F3EC] dark:bg-[#146C43]/25 text-[#146C43] dark:text-[#4ADE80]">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                Priya Hardware
              </p>
              <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                Payment received
              </p>
            </div>
          </div>
          <span className="font-mono-num text-sm font-semibold text-[#146C43] dark:text-[#4ADE80]">
            +₹1,200
          </span>
        </div>
      </motion.div>

      {/* Floating Card Bottom-Right: Offline Sync Ready */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="hidden sm:block absolute -right-2 bottom-20 z-20 w-52 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-3.5 shadow-[0_12px_30px_-10px_rgba(24,26,23,0.14)] dark:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EC] dark:bg-[#146C43]/25 text-[#146C43] dark:text-[#4ADE80]">
            <CloudCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
              Backed up locally
            </p>
            <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
              Works offline · Cloud synced
            </p>
          </div>
        </div>
      </motion.div>

      {/* Realistic Android Phone Fallback */}
      <AndroidMockup time="11:24">
        <div className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] px-4 pt-3 pb-3.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                Lakshmi General Store
              </p>
              <h2 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                Customer Ledger
              </h2>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E2D9] dark:border-[#343A31] bg-[#FAF9F5] dark:bg-[#141713] px-2.5 py-1 text-[11px] font-medium text-[#4B5048] dark:text-[#B8BCB3]">
              <span>EN / हिं / తె</span>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-[#181A17] dark:bg-[#232822] p-3 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-white/70">Total to receive</p>
                <p className="font-mono-num text-xl font-semibold tracking-tight">
                  ₹{totalReceive.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-white/70">Today</p>
                <p className="font-mono-num text-xs font-medium text-[#86EFAC]">
                  +₹3,400 In · ₹{todayUdhaar.toLocaleString('en-IN')} Out
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-2 rounded-lg border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] px-2.5 py-1.5 text-xs text-[#6E736A] dark:text-[#8B9186]">
            <Search className="h-3.5 w-3.5" />
            <span>Search 42 customers...</span>
          </div>
        </div>

        <div className="flex-1 divide-y divide-[#EFECE4] dark:divide-[#2A2F28] overflow-hidden px-4">
          <div
            className={`flex items-center justify-between py-2.5 transition-colors duration-200 ${
              stage === 'recorded'
                ? 'bg-[#E8F3EC]/50 dark:bg-[#146C43]/20 -mx-2 px-2 rounded-lg'
                : ''
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                  Ravi Verma
                </p>
                {stage === 'recorded' && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#146C43] dark:text-[#4ADE80]">
                    <Check className="h-3 w-3" />
                    Updated
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                {stage === 'recorded' ? 'Just now · Voice entry (+₹500)' : 'Today · 10:15 AM'}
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
              <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                Anitha Rao
              </p>
              <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">Today · 09:40 AM</p>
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

        <div className="mx-3 mb-3 rounded-2xl border border-[#DCE8E0] dark:border-[#2A3A30] bg-white dark:bg-[#1C201B] p-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#146C43] dark:bg-[#198754] text-white">
                <Mic className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                  {stage === 'listening'
                    ? '“Ravi ki khata mein 500…”'
                    : '“₹500 udhaar add kar diya”'}
                </p>
                <p className="text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                  {stage === 'recorded' ? 'Saved to Ravi Verma' : 'Voice assistant active'}
                </p>
              </div>
            </div>
            <div className="shrink-0">
              {stage === 'recorded' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#146C43] dark:text-[#4ADE80]">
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
    <section className="relative overflow-hidden border-b border-[#E5E2D9] dark:border-[#2A2F28] ledger-grid-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Copy & Interactive Voice Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80] tracking-tight">
              Your business. Your books. Simply managed.
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.3vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
              Your business ledger.
              <br />
              Now speaks your language.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4B5048] dark:text-[#B8BCB3] sm:text-lg">
              Track udhaar, record payments, and manage customer accounts effortlessly.
              Just speak naturally or make a few taps. Simpbook takes care of the bookkeeping.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenEarlyAccess}
                className="inline-flex items-center justify-center rounded-xl bg-[#146C43] dark:bg-[#198754] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#0F5132] dark:hover:bg-[#1FA063] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Started
              </button>
              <a
                href="#showcase"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#1C201B] px-6 py-3 text-sm font-semibold text-[#181A17] dark:text-[#F2F1EB] transition-colors duration-150 hover:bg-[#F3F1EA] dark:hover:bg-[#252A23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80] whitespace-nowrap shrink-0"
              >
                Explore Simpbook
                <ChevronRight className="h-4 w-4 text-[#4B5048] dark:text-[#B8BCB3]" />
              </a>
            </div>

            {/* Interactive Voice Entry Demonstration Card */}
            <div className="mt-10 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-5 shadow-[0_8px_24px_-12px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div className="flex items-center justify-between gap-4 border-b border-[#EFECE4] dark:border-[#2A2F28] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F3EC] dark:bg-[#146C43]/25 text-[#146C43] dark:text-[#4ADE80]">
                    <Mic className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                      Live Voice Bookkeeping Preview
                    </p>
                    <p className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                      {stage === 'listening'
                        ? 'Listening in Hindi / Hinglish...'
                        : stage === 'confirming'
                          ? 'Parsing party & amount...'
                          : 'Entry recorded in Ravi Verma’s khata'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={replayVoiceDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2D9] dark:border-[#343A31] bg-[#FAF9F5] dark:bg-[#141713] px-3 py-1.5 text-xs font-medium text-[#181A17] dark:text-[#F2F1EB] transition-colors hover:bg-[#F3F1EA] dark:hover:bg-[#252A23] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#4B5048] dark:text-[#B8BCB3]" />
                  Replay voice
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium text-[#6E736A] dark:text-[#8B9186]">
                      Shopkeeper
                    </span>
                    <p className="mt-0.5 text-sm font-medium text-[#181A17] dark:text-[#F2F1EB]">
                      “Ravi ki khata mein 500 rupaye udhaar add karo.”
                    </p>
                  </div>
                  <VoiceWaveform active={stage === 'listening'} barCount={10} className="shrink-0 mt-2" />
                </div>

                <AnimatePresence mode="wait">
                  {stage !== 'listening' && (
                    <motion.div
                      key="simpbook-reply"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl bg-[#F3F1EA] dark:bg-[#141713] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#146C43] dark:text-[#4ADE80]">
                          Simpbook
                        </span>
                        <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                          {stage === 'recorded' ? 'Saved · ₹500 Udhaar' : 'Confirming...'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-medium text-[#181A17] dark:text-[#F2F1EB]">
                        “₹500 udhaar Ravi ke account mein add kar diya.”
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Smartphone + 5 Floating 3D UI Elements */}
          <div className="relative lg:col-span-6 flex flex-col items-center justify-center">
            <Suspense fallback={phoneFallback}>
              <LazyHeroPhone3D stage={stage} isDark={isDark} fallback={phoneFallback} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
