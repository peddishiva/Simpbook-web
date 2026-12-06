import { useEffect, useRef, useState } from 'react';
import { Mic, CheckCircle2 } from 'lucide-react';
import { LANGUAGE_SAMPLES } from '../data/simpbookData';
import { VoiceWaveform } from './VoiceWaveform';
import { Tilt3DCard } from './three/Tilt3DCard';

export function LanguageSection() {
  const [activeId, setActiveId] = useState<'en' | 'te' | 'hi'>('te');
  const [simulating, setSimulating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const activeSample =
    LANGUAGE_SAMPLES.find((lang) => lang.id === activeId) ?? LANGUAGE_SAMPLES[0];

  const handleSelectLanguage = (id: 'en' | 'te' | 'hi') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setActiveId(id);
    setSimulating(true);
    timerRef.current = setTimeout(() => setSimulating(false), 1200);
  };

  return (
    <section
      id="languages"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#F3F1EA]/55 dark:bg-[#161915] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80]">
            Built for Local Merchants
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
            Your language. Your business.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
            Manage your khata in English, తెలుగు, or हिन्दी. Choose a language below to preview
            how Simpbook listens, responds, and records your ledger.
          </p>
        </div>

        {/* 3 Language Selection Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {LANGUAGE_SAMPLES.map((lang) => {
            const isSelected = lang.id === activeId;
            return (
              <Tilt3DCard key={lang.id} maxTiltDeg={5.5} className="flex">
                <button
                  type="button"
                  onClick={() => handleSelectLanguage(lang.id)}
                  className={`w-full text-left rounded-3xl border p-6 transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#146C43] dark:border-[#4ADE80] bg-white dark:bg-[#1C201B] shadow-[0_12px_30px_-12px_rgba(20,108,67,0.22)] dark:shadow-none'
                      : 'border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#141713] hover:bg-white dark:hover:bg-[#1C201B]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB]">
                      {lang.nativeName}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isSelected
                          ? 'text-[#146C43] dark:text-[#4ADE80]'
                          : 'text-[#6E736A] dark:text-[#8B9186]'
                      }`}
                    >
                      {isSelected ? 'Active preview' : 'Preview'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#6E736A] dark:text-[#8B9186]">
                    {lang.label}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
                    {lang.regionHint}
                  </p>
                </button>
              </Tilt3DCard>
            );
          })}
        </div>

        {/* Live Language Output Preview Panel */}
        <div className="mt-6 rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-6 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#146C43] dark:bg-[#198754] text-white">
                    <Mic className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                      Merchant Voice Input ({activeSample.label})
                    </p>
                    <p className="text-sm font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                      {activeSample.userPrompt}
                    </p>
                  </div>
                </div>
                <VoiceWaveform active={simulating} barCount={10} className="hidden sm:flex shrink-0" />
              </div>

              <div className="rounded-2xl bg-[#F3F1EA] dark:bg-[#141713] p-4">
                <p className="text-xs font-semibold text-[#146C43] dark:text-[#4ADE80]">
                  Simpbook Confirmation
                </p>
                <p className="mt-1 text-sm font-medium text-[#181A17] dark:text-[#F2F1EB]">
                  {activeSample.simpbookReply}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#141713] p-5">
              <div className="flex items-center justify-between border-b border-[#E5E2D9] dark:border-[#2A2F28] pb-2.5">
                <span className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                  Recorded Khata Entry
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#146C43] dark:text-[#4ADE80]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmed
                </span>
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6E736A] dark:text-[#8B9186]">Customer</span>
                  <span className="font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                    {activeSample.parsedCustomer}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E736A] dark:text-[#8B9186]">Transaction</span>
                  <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                    {activeSample.parsedType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E736A] dark:text-[#8B9186]">Amount</span>
                  <span className="font-mono-num font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    ₹{activeSample.parsedAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E736A] dark:text-[#8B9186]">Source</span>
                  <span className="text-[#4B5048] dark:text-[#B8BCB3]">
                    {activeSample.parsedNote}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
