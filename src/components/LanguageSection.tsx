import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, CheckCircle2 } from 'lucide-react';
import { LANGUAGE_SAMPLES } from '../data/simpbookData';
import { VoiceWaveform } from './VoiceWaveform';

type ComparisonMode = 'udhaar' | 'payment';

export function LanguageSection() {
  const [activeId, setActiveId] = useState<'en' | 'te' | 'hi'>('te');
  const [mode, setMode] = useState<ComparisonMode>('udhaar');
  const [simulating, setSimulating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const activeSample =
    LANGUAGE_SAMPLES.find((lang) => lang.id === activeId) ?? LANGUAGE_SAMPLES[0];

  const triggerSimulation = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSimulating(true);
    timerRef.current = setTimeout(() => setSimulating(false), 1200);
  };

  const handleSelectLanguage = (id: 'en' | 'te' | 'hi') => {
    setActiveId(id);
    triggerSimulation();
  };

  const handleSwitchMode = (nextMode: ComparisonMode) => {
    setMode(nextMode);
    triggerSimulation();
  };

  const isUdhaar = mode === 'udhaar';
  const spokenPrompt = isUdhaar ? activeSample.userPrompt : activeSample.paymentPrompt;
  const replyText = isUdhaar ? activeSample.simpbookReply : activeSample.paymentReply;
  const customerName = isUdhaar ? activeSample.parsedCustomer : activeSample.paymentCustomer;
  const txTypeLabel = isUdhaar ? activeSample.parsedType : 'Payment Received';
  const txAmount = isUdhaar ? activeSample.parsedAmount : activeSample.paymentAmount;
  const balanceAfter = isUdhaar
    ? activeSample.parsedBalanceAfter
    : activeSample.paymentBalanceAfter;

  return (
    <section
      id="languages"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#0E1014] py-24 sm:py-32 lg:py-36 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        {/* Header + Transaction Type Switch */}
        <div
          data-story-reveal
          className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
              Multilingual by Design
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.15rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#111214] dark:text-[#F5F5F7]">
              Your language.
              <br />
              Your business.
            </h2>
            <p className="mt-5 text-[17px] leading-[1.55] text-[#6E6E73] dark:text-[#86868B]">
              Compare preset English, తెలుగు, and हिन्दी sample phrases below to preview how
              the same shop transaction maps to a structured khata entry.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Compare transaction type"
            className="inline-flex self-start rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#14171E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isUdhaar}
              onClick={() => handleSwitchMode('udhaar')}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                isUdhaar
                  ? 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
              }`}
            >
              Udhaar ₹500
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isUdhaar}
              onClick={() => handleSwitchMode('payment')}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                !isUdhaar
                  ? 'bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
              }`}
            >
              Payment ₹1,200
            </button>
          </div>
        </div>

        {/* Sculptural 3-Language Side-by-Side Comparison Strip */}
        <div
          data-story-reveal
          className="mt-14 grid grid-cols-1 divide-y divide-black/[0.08] dark:divide-white/[0.1] md:grid-cols-3 md:divide-x md:divide-y-0 border-y border-black/[0.08] dark:border-white/[0.1]"
        >
          {LANGUAGE_SAMPLES.map((lang) => {
            const isSelected = lang.id === activeId;
            const cardPrompt = isUdhaar ? lang.userPrompt : lang.paymentPrompt;
            return (
              <button
                key={lang.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectLanguage(lang.id)}
                className="group flex flex-col justify-between text-left py-8 md:px-7 first:md:pl-0 last:md:pr-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={`font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] transition-colors ${
                        isSelected
                          ? 'text-[#111214] dark:text-[#F5F5F7]'
                          : 'text-[#48484E] dark:text-[#B8B8BF] group-hover:text-[#111214] dark:group-hover:text-[#F5F5F7]'
                      }`}
                    >
                      {lang.nativeName}
                    </span>
                    <span
                      className={`text-xs font-medium transition-colors ${
                        isSelected
                          ? 'text-[#0066CC] dark:text-[#2997FF]'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#111214] dark:group-hover:text-[#F5F5F7]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Compare'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    {lang.label} · {lang.regionHint}
                  </p>
                </div>

                <p
                  className={`mt-6 text-[15px] font-medium leading-relaxed transition-colors ${
                    isSelected
                      ? 'text-[#111214] dark:text-[#F5F5F7]'
                      : 'text-[#48484E] dark:text-[#C7C7CC] group-hover:text-[#111214] dark:group-hover:text-[#F5F5F7]'
                  }`}
                >
                  “{cardPrompt}”
                </p>

                <span
                  aria-hidden="true"
                  className={`mt-6 block h-[2px] transition-all duration-300 ${
                    isSelected
                      ? 'w-16 bg-[#0066CC] dark:bg-[#2997FF]'
                      : 'w-10 bg-black/[0.14] dark:bg-white/[0.18] group-hover:bg-black/30 dark:group-hover:bg-white/35'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Clean Split Output Stage */}
        <div className="mt-10 rounded-[32px] bg-white dark:bg-[#14171E] p-7 sm:p-10 lg:p-12 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.1)] dark:shadow-none border border-black/[0.04] dark:border-white/[0.06]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Native Speech + Simpbook Spoken Confirmation */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black">
                    <Mic className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                      Sample Phrase · {activeSample.label}
                    </p>
                    <p className="text-xs text-[#6E6E73]/80 dark:text-[#86868B]/80">
                      {activeSample.parsedNote}
                    </p>
                  </div>
                </div>
                <VoiceWaveform active={simulating} barCount={12} className="hidden sm:flex shrink-0" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSample.id}-${mode}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <p className="font-display text-xl sm:text-2xl font-semibold leading-snug tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]">
                    “{spokenPrompt}”
                  </p>

                  <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#0E1014] p-5">
                    <p className="text-xs font-semibold text-[#0066CC] dark:text-[#2997FF]">
                      Sample Simpbook Reply
                    </p>
                    <p className="mt-1.5 text-base font-medium leading-relaxed text-[#111214] dark:text-[#F5F5F7]">
                      {replyText}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: Unified Structured Ledger Entry */}
            <div className="lg:col-span-5 lg:border-l lg:border-black/[0.07] lg:dark:border-white/[0.08] lg:pl-10">
              <div className="flex items-center justify-between pb-4 border-b border-black/[0.07] dark:border-white/[0.08]">
                <span className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                  Sample Khata Entry
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0066CC] dark:text-[#2997FF]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Preview
                </span>
              </div>

              <dl className="mt-4 space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E6E73] dark:text-[#86868B]">Customer</dt>
                  <dd className="font-semibold text-[#111214] dark:text-[#F5F5F7]">
                    {customerName}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E6E73] dark:text-[#86868B]">Transaction</dt>
                  <dd
                    className={`font-semibold ${
                      isUdhaar
                        ? 'text-[#B45309] dark:text-[#FBBF24]'
                        : 'text-[#0066CC] dark:text-[#2997FF]'
                    }`}
                  >
                    {txTypeLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6E6E73] dark:text-[#86868B]">Amount</dt>
                  <dd className="font-mono-num text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                    ₹{txAmount.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-black/[0.07] dark:border-white/[0.08] pt-3.5">
                  <dt className="text-[#6E6E73] dark:text-[#86868B]">Updated Balance Due</dt>
                  <dd className="font-mono-num text-lg font-bold text-[#111214] dark:text-[#F5F5F7]">
                    ₹{balanceAfter.toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
