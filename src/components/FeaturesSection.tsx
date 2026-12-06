import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  BookOpen,
  ArrowLeftRight,
  Languages,
  WifiOff,
  ShieldCheck,
  FileEdit,
  BarChart3,
  Check,
  Lock,
} from 'lucide-react';
import { VoiceWaveform } from './VoiceWaveform';
import { Tilt3DCard } from './three/Tilt3DCard';

export function FeaturesSection() {
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'EN' | 'TE' | 'HI'>('HI');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTestVoice = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVoicePlaying(true);
    timerRef.current = setTimeout(() => setVoicePlaying(false), 1800);
  };

  const langMap = {
    EN: {
      phrase: '“Add 500 credit to Ravi Verma”',
      result: 'Added ₹500 Udhaar · English',
    },
    TE: {
      phrase: '“రవి ఖాతాలో 500 రూపాయలు ఉదార్”',
      result: 'రవి ఖాతా ₹500 జమ · తెలుగు',
    },
    HI: {
      phrase: '“रवि के खाते में 500 रुपये उधार जोड़ दो”',
      result: 'रवि खाता ₹500 उधार · हिन्दी',
    },
  };

  return (
    <section
      id="features"
      className="border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FAF9F5] dark:bg-[#111310] py-20 sm:py-28 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#146C43] dark:text-[#4ADE80]">
            Purpose-Built Capabilities
          </p>
          <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#181A17] dark:text-[#F5F5F7]">
            Every tool a local business needs, without accounting bloat.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#6E736A] dark:text-[#989E93] sm:text-lg">
            Designed around real counter workflows: quick speech, clear customer ledgers,
            and reliable records.
          </p>
        </div>

        {/* Apple-Inspired Bento Grid — Airy Spacing & Unstuffed Surfaces */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-6">
          {/* 1. Voice-powered bookkeeping (Wide spotlight: col-span-4) */}
          <Tilt3DCard maxTiltDeg={3.5} className="md:col-span-4 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-9 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                    <Mic className="h-3.5 w-3.5" />
                    <span>Voice-powered bookkeeping</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-2xl sm:text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#181A17] dark:text-[#F5F5F7]">
                    Speak naturally to record without forms.
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                    Hold the mic while packing an order. Simpbook identifies the customer,
                    amount, and udhaar or payment automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="rounded-full bg-[#E8F3EC] dark:bg-[#146C43]/25 px-4 py-2 text-xs font-semibold text-[#146C43] dark:text-[#4ADE80] transition-colors hover:bg-[#d8ebdf] dark:hover:bg-[#146C43]/35 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {voicePlaying ? 'Parsing speech...' : 'Test voice parser'}
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 rounded-2xl bg-[#F7F6F2] dark:bg-[#121411] p-5 sm:grid-cols-2 sm:items-center">
                <div>
                  <span className="text-[11px] font-medium text-[#6E736A] dark:text-[#8B9186]">
                    Spoken at counter
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#181A17] dark:text-[#F5F5F7]">
                    “Suresh Textiles ka 1,800 rupaye payment jama karo.”
                  </p>
                  <div className="mt-3">
                    <VoiceWaveform active={voicePlaying} barCount={12} />
                  </div>
                </div>
                <div className="sm:border-l sm:border-black/[0.06] sm:dark:border-white/[0.08] sm:pl-6 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#8B9186]">Customer</span>
                    <span className="font-semibold text-[#181A17] dark:text-[#F5F5F7]">
                      Suresh Textiles
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#8B9186]">Type</span>
                    <span className="font-semibold text-[#146C43] dark:text-[#4ADE80]">
                      Payment Received
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#8B9186]">Amount</span>
                    <span className="font-mono-num font-bold text-[#181A17] dark:text-[#F5F5F7]">
                      ₹1,800
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 2. Digital customer khata (col-span-2) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-2 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Digital customer khata</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Individual ledgers with full history.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  Every account displays running balances chronologically.
                </p>
              </div>

              <div className="mt-7 rounded-2xl bg-[#F7F6F2] dark:bg-[#121411] p-4">
                <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-2.5">
                  <span className="text-xs font-semibold text-[#181A17] dark:text-[#F5F5F7]">
                    Anitha Rao
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                    Due ₹4,200
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#989E93]">05 Dec · Rice 25kg</span>
                    <span className="font-mono-num font-semibold text-[#B45309] dark:text-[#FBBF24]">
                      +₹1,450
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#989E93]">02 Dec · UPI Paid</span>
                    <span className="font-mono-num font-semibold text-[#146C43] dark:text-[#4ADE80]">
                      -₹1,000
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E736A] dark:text-[#989E93]">29 Nov · Cooking Oil</span>
                    <span className="font-mono-num font-semibold text-[#B45309] dark:text-[#FBBF24]">
                      +₹3,750
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 3. Simple credit and payment tracking (col-span-3) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-3 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>Credit &amp; payment tracking</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl sm:text-[22px] font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Track udhaar, collections, and dues clearly.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  Clear labels distinguish credit given from payments received so balances are
                  never misread.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-[#FEF3C7]/55 dark:bg-[#F59E0B]/12 p-4">
                  <span className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
                    Udhaar Given
                  </span>
                  <p className="mt-1.5 font-mono-num text-2xl font-bold tracking-tight text-[#92400E] dark:text-[#FBBF24]">
                    ₹6,450
                  </p>
                  <p className="mt-1 text-[11px] text-[#78350F]/80 dark:text-[#FDE68A]/75">
                    9 entries this week
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E8F3EC]/80 dark:bg-[#146C43]/22 p-4">
                  <span className="text-xs font-medium text-[#0F5132] dark:text-[#86EFAC]">
                    Payments In
                  </span>
                  <p className="mt-1.5 font-mono-num text-2xl font-bold tracking-tight text-[#0F5132] dark:text-[#4ADE80]">
                    ₹8,900
                  </p>
                  <p className="mt-1 text-[11px] text-[#146C43]/85 dark:text-[#86EFAC]/75">
                    11 settlements
                  </p>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 4. Multilingual experience (col-span-3) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-3 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <Languages className="h-3.5 w-3.5" />
                  <span>Multilingual experience</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl sm:text-[22px] font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Works in English, Telugu, and Hindi.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  Switch interface and voice recognition language anytime to match your counter.
                </p>
              </div>

              <div className="mt-7 rounded-2xl bg-[#F7F6F2] dark:bg-[#121411] p-4">
                <div className="flex items-center gap-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] p-1">
                  {(
                    [
                      { id: 'EN', label: 'English' },
                      { id: 'TE', label: 'తెలుగు' },
                      { id: 'HI', label: 'हिन्दी' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedLang(item.id)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        selectedLang === item.id
                          ? 'bg-white dark:bg-[#232822] text-[#181A17] dark:text-[#F5F5F7] shadow-xs'
                          : 'text-[#6E736A] dark:text-[#989E93]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3.5">
                  <p className="text-sm font-medium text-[#181A17] dark:text-[#F5F5F7]">
                    {langMap[selectedLang].phrase}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#146C43] dark:text-[#4ADE80]">
                    {langMap[selectedLang].result}
                  </p>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 5. Offline-first functionality (col-span-2) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-2 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Offline-first</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Keep recording without internet.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  No spinning loaders during rush hour. Entries save straight to device storage.
                </p>
              </div>

              <div className="mt-7 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs">
                <div className="flex items-center justify-between text-[#6E736A] dark:text-[#989E93]">
                  <span>Network state</span>
                  <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                    No signal
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-medium text-[#181A17] dark:text-[#F5F5F7]">
                    Kiran Dairy · ₹650
                  </span>
                  <span className="font-medium text-[#146C43] dark:text-[#4ADE80]">
                    Saved locally
                  </span>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 6. Secure cloud backup (col-span-2) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-2 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Secure cloud backup</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Encrypted sync when back online.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  Switch phones without losing years of customer balances and history.
                </p>
              </div>

              <div className="mt-7 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-[#181A17] dark:text-[#F5F5F7]">
                  <Lock className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                  <span>Encrypted backup snapshot</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[#6E736A] dark:text-[#989E93]">
                  <span>42 customer khatas</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#146C43] dark:text-[#4ADE80]">
                    <Check className="h-3.5 w-3.5" />
                    Synced
                  </span>
                </div>
              </div>
            </article>
          </Tilt3DCard>

          {/* 7. Simple transaction management (col-span-2) */}
          <Tilt3DCard maxTiltDeg={4} className="md:col-span-2 flex">
            <article className="flex w-full flex-col justify-between rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-8 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <FileEdit className="h-3.5 w-3.5" />
                  <span>Correction audit trail</span>
                </div>
                <h3 className="mt-2.5 font-display text-xl font-bold tracking-[-0.015em] text-[#181A17] dark:text-[#F5F5F7]">
                  Edit mistakes cleanly.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  Adjust wrong figures while preserving an audit record of every edit.
                </p>
              </div>

              <div className="mt-7 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#6E736A] dark:text-[#8B9186] line-through font-mono-num">
                    ₹550
                  </span>
                  <span className="font-mono-num font-bold text-[#181A17] dark:text-[#F5F5F7]">
                    Corrected → ₹500
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#6E736A] dark:text-[#989E93]">
                  Verified with Ravi at 11:30 AM
                </p>
              </div>
            </article>
          </Tilt3DCard>

          {/* 8. Business insights (Full-width Apple-style editorial metric strip: col-span-6) */}
          <Tilt3DCard maxTiltDeg={2.5} className="md:col-span-6">
            <article className="grid grid-cols-1 items-center gap-8 rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#181B17] p-7 sm:p-10 lg:grid-cols-12 shadow-[0_12px_36px_-18px_rgba(24,26,23,0.08)] dark:shadow-none">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>Business insights</span>
                </div>
                <h3 className="mt-2.5 font-display text-2xl sm:text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#181A17] dark:text-[#F5F5F7]">
                  Receivables and daily collections at a glance.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4B5048] dark:text-[#A1A79C]">
                  No complicated accounting charts. Just clear daily totals of udhaar given,
                  cash collected, and top outstanding balances.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 divide-y divide-black/[0.06] dark:divide-white/[0.08] sm:grid-cols-3 sm:divide-y-0 sm:divide-x rounded-2xl bg-[#F7F6F2] dark:bg-[#121411] p-2">
                <div className="p-4 sm:px-6">
                  <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                    Total Receivables
                  </span>
                  <p className="mt-1.5 font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight text-[#181A17] dark:text-[#F5F5F7]">
                    ₹24,850
                  </p>
                  <p className="mt-1 text-xs text-[#6E736A] dark:text-[#989E93]">
                    18 open accounts
                  </p>
                </div>
                <div className="p-4 sm:px-6">
                  <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                    Collected Today
                  </span>
                  <p className="mt-1.5 font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight text-[#146C43] dark:text-[#4ADE80]">
                    ₹3,400
                  </p>
                  <p className="mt-1 text-xs text-[#6E736A] dark:text-[#989E93]">
                    6 payments received
                  </p>
                </div>
                <div className="p-4 sm:px-6">
                  <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                    Settled This Week
                  </span>
                  <p className="mt-1.5 font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight text-[#181A17] dark:text-[#F5F5F7]">
                    14
                  </p>
                  <p className="mt-1 text-xs text-[#6E736A] dark:text-[#989E93]">
                    Accounts cleared
                  </p>
                </div>
              </div>
            </article>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
