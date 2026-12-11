import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, RotateCcw, BookOpen, Check, FileEdit } from 'lucide-react';
import { GENERATED_IMAGES, WEEKLY_INSIGHTS_DATA } from '../data/simpbookData';

interface WorkflowStep {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  caption: string;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Add your customers.',
    description:
      'Create a digital khata for each regular customer in seconds with their name, shop or locality, and opening balance.',
    image: GENERATED_IMAGES.ledgerStillLife,
    imageAlt: 'Android smartphone beside a traditional stitched paper accounting ledger',
    caption: 'Meena Provisions · Opening balance ₹0 · Saved',
  },
  {
    number: '02',
    title: 'Record transactions.',
    description:
      'Speak naturally in English, Telugu, or Hindi — or tap the clean keypad to log credit and payment entries in seconds.',
    image: GENERATED_IMAGES.merchantCounter,
    imageAlt: 'Local shopkeeper at counter holding smartphone beside paper ledger',
    caption: '“Meena ke khate mein 450 udhaar” · Recorded at 10:42 AM',
  },
  {
    number: '03',
    title: 'Stay in control.',
    description:
      'Check accurate customer balances, chronological transaction history, and pending collections whenever you open the app.',
    image: GENERATED_IMAGES.marketShop,
    imageAlt: 'Merchant reviewing customer accounts on Android phone',
    caption: 'Running due ₹1,850 across 4 sample entries · Updated',
  },
];

function EditorialPhoto({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-[28px] bg-[#F5F5F7] dark:bg-[#14171E] p-8 text-center">
        <BookOpen className="h-9 w-9 text-[#0066CC] dark:text-[#2997FF]" />
        <p className="mt-3 max-w-xs text-sm text-[#6E6E73] dark:text-[#86868B]">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={1200}
      height={900}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-full object-cover"
    />
  );
}

export function FeaturesSection() {
  const [khataAdded, setKhataAdded] = useState(false);
  const [activeDayIdx, setActiveDayIdx] = useState<number>(WEEKLY_INSIGHTS_DATA.length - 1);
  const [workflowStepIdx, setWorkflowStepIdx] = useState<number>(0);

  const selectedInsight = WEEKLY_INSIGHTS_DATA[activeDayIdx] ?? WEEKLY_INSIGHTS_DATA[0];
  const weeklyCollectionsTotal = WEEKLY_INSIGHTS_DATA.reduce(
    (sum, item) => sum + item.collected,
    0
  );
  const activeStep = WORKFLOW_STEPS[workflowStepIdx] ?? WORKFLOW_STEPS[0];
  const maxBarValue = 5000;

  return (
    <section
      id="features"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-black py-24 sm:py-32 lg:py-40 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="mx-auto max-w-3xl text-center" data-story-reveal>
          <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
            Designed for Real Counters
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.15rem,4.6vw,3.85rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#111214] dark:text-[#F5F5F7]">
            Every tool a local business needs.
            <br className="hidden sm:inline" /> Zero accounting bloat.
          </h2>
        </div>

        {/* Editorial Alternating Chapters */}
        <div className="mt-20 sm:mt-28 space-y-24 sm:space-y-32 lg:space-y-40">
          {/* Chapter 01 — Digital Customer Khata (Text Left, Product Visual Right) */}
          <div
            data-story-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
          >
            <div className="lg:col-span-5">
              <p className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                01 · Digital Customer Khata
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
                Every customer. One running truth.
              </h3>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#6E6E73] dark:text-[#86868B]">
                Give every regular buyer an individual digital khata with chronological entries,
                item notes, and exact running balances — always readable in seconds.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setKhataAdded((prev) => !prev)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-black/[0.12] dark:border-white/[0.15] px-5 text-sm font-medium text-[#111214] dark:text-[#F5F5F7] transition-colors hover:bg-[#F5F5F7] dark:hover:bg-[#14171E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer"
                >
                  {khataAdded ? (
                    <>
                      <RotateCcw className="h-4 w-4 text-[#6E6E73] dark:text-[#86868B]" />
                      Reset balance
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" />
                      Try adding ₹350 udhaar
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] dark:bg-[#0E1014] p-4 sm:p-10">
                <div className="rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#14171E] p-5 sm:p-8 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.12)] dark:shadow-none border border-black/[0.05] dark:border-white/[0.06]">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-6">
                    <div>
                      <p className="text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                        Customer Khata · Sri Sai Provisions
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]">
                        Anitha Rao
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                        Outstanding Balance
                      </p>
                      <p className="mt-0.5 font-mono-num text-3xl font-bold tracking-tight text-[#B45309] dark:text-[#FBBF24]">
                        ₹{khataAdded ? '4,550' : '4,200'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                    <AnimatePresence initial={false}>
                      {khataAdded && (
                        <motion.div
                          key="new-sugar-row"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="flex items-center justify-between py-4 -mx-3 px-3 rounded-xl bg-[#0066CC]/[0.06] dark:bg-[#2997FF]/[0.12]">
                            <div>
                              <p className="text-sm font-semibold text-[#111214] dark:text-[#F5F5F7]">
                                Sugar 5kg
                              </p>
                              <p className="mt-0.5 text-xs text-[#0066CC] dark:text-[#2997FF]">
                                Sample entry · Interactive preview
                              </p>
                            </div>
                            <span className="font-mono-num text-base font-semibold text-[#B45309] dark:text-[#FBBF24]">
                              Udhaar ₹350
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex items-center justify-between py-4">
                      <div>
                        <p className="text-sm font-medium text-[#111214] dark:text-[#F5F5F7]">
                          Rice 25kg bag
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#86868B]">
                          Today · 09:40 AM · Voice entry
                        </p>
                      </div>
                      <span className="font-mono-num text-base font-semibold text-[#B45309] dark:text-[#FBBF24]">
                        Udhaar ₹1,450
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-4">
                      <div>
                        <p className="text-sm font-medium text-[#111214] dark:text-[#F5F5F7]">
                          UPI Payment Received
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#86868B]">
                          02 Dec · Manual entry
                        </p>
                      </div>
                      <span className="font-mono-num text-base font-semibold text-[#0066CC] dark:text-[#2997FF]">
                        Paid ₹1,000
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-4">
                      <div>
                        <p className="text-sm font-medium text-[#111214] dark:text-[#F5F5F7]">
                          Cooking Oil 15L tin
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#86868B]">
                          29 Nov · Voice entry
                        </p>
                      </div>
                      <span className="font-mono-num text-base font-semibold text-[#B45309] dark:text-[#FBBF24]">
                        Udhaar ₹3,750
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 02 — Daily Cashflow & Receivables (Visual Left, Text Right) */}
          <div
            data-story-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
          >
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] dark:bg-[#0E1014] p-4 sm:p-10">
                <div className="rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#14171E] p-4 sm:p-8 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.12)] dark:shadow-none border border-black/[0.05] dark:border-white/[0.06]">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-5">
                    <div>
                      <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                        7-Day Cashflow · {selectedInsight.day}
                      </p>
                      <div className="mt-2 flex flex-wrap items-baseline gap-6">
                        <div>
                          <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                            Collected
                          </span>
                          <p className="font-mono-num text-2xl font-bold text-[#0066CC] dark:text-[#2997FF]">
                            ₹{selectedInsight.collected.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                            Udhaar Given
                          </span>
                          <p className="font-mono-num text-2xl font-bold text-[#B45309] dark:text-[#FBBF24]">
                            ₹{selectedInsight.udhaar.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      Tap any day to inspect
                    </p>
                  </div>

                  {/* Minimalist Precision Bar Visualization */}
                  <div className="mt-6 sm:mt-7 grid grid-cols-7 gap-1 sm:gap-3 items-end h-[180px]">
                    {WEEKLY_INSIGHTS_DATA.map((item, idx) => {
                      const isSelected = idx === activeDayIdx;
                      const colPct = Math.max(16, Math.round((item.collected / maxBarValue) * 100));
                      const udhPct = Math.max(14, Math.round((item.udhaar / maxBarValue) * 100));

                      return (
                        <button
                          key={item.day}
                          type="button"
                          onMouseEnter={() => setActiveDayIdx(idx)}
                          onFocus={() => setActiveDayIdx(idx)}
                          onClick={() => setActiveDayIdx(idx)}
                          aria-label={`${item.day}: Collected ₹${item.collected}, Udhaar ₹${item.udhaar}`}
                          className={`group flex h-full flex-col items-center justify-end gap-2 sm:gap-2.5 rounded-xl sm:rounded-2xl px-0.5 sm:px-1 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                            isSelected
                              ? 'bg-[#F5F5F7] dark:bg-[#1C202B]'
                              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex h-[126px] w-full items-end justify-center gap-1 sm:gap-1.5">
                            <div
                              className={`w-2 sm:w-3.5 rounded-full transition-all duration-300 ${
                                isSelected
                                  ? 'bg-[#0066CC] dark:bg-[#2997FF]'
                                  : 'bg-[#0066CC]/30 dark:bg-[#2997FF]/30 group-hover:bg-[#0066CC]/55'
                              }`}
                              style={{ height: `${colPct}%` }}
                            />
                            <div
                              className={`w-2 sm:w-3.5 rounded-full transition-all duration-300 ${
                                isSelected
                                  ? 'bg-[#D97706] dark:bg-[#FBBF24]'
                                  : 'bg-[#D97706]/30 dark:bg-[#FBBF24]/30 group-hover:bg-[#D97706]/55'
                              }`}
                              style={{ height: `${udhPct}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10.5px] sm:text-[11px] font-medium transition-colors ${
                              isSelected
                                ? 'text-[#111214] dark:text-[#F5F5F7]'
                                : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                            }`}
                          >
                            {item.day}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <p className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                02 · Receivables &amp; Collections
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
                Clarity over every rupee in and out.
              </h3>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#6E6E73] dark:text-[#A1A1A6]">
                No complex accounting statements. Clear daily figures separate udhaar given from
                payments collected so balances are never misread at closing time.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4 border-t border-black/[0.08] dark:border-white/[0.1] pt-6">
                <div>
                  <p className="font-mono-num text-lg sm:text-2xl font-bold text-[#111214] dark:text-[#F5F5F7]">
                    ₹24,850
                  </p>
                  <p className="mt-1 text-[11px] sm:text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Total Receivables
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-lg sm:text-2xl font-bold text-[#0066CC] dark:text-[#2997FF]">
                    ₹{weeklyCollectionsTotal.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-1 text-[11px] sm:text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Weekly Collections
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-lg sm:text-2xl font-bold text-[#111214] dark:text-[#F5F5F7]">
                    14
                  </p>
                  <p className="mt-1 text-[11px] sm:text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                    Settled Khatas
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 03 — From Paper Notebook to Digital Ledger (Text Left, Editorial Photography Right) */}
          <div
            id="how-it-works"
            data-story-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
          >
            <div className="lg:col-span-5">
              <p className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                03 · How Simpbook Works
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
                From paper notebook to digital ledger in three steps.
              </h3>

              <div className="mt-8 divide-y divide-black/[0.08] dark:divide-white/[0.1] border-y border-black/[0.08] dark:border-white/[0.1]">
                {WORKFLOW_STEPS.map((step, idx) => {
                  const isSelected = idx === workflowStepIdx;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => setWorkflowStepIdx(idx)}
                      className="w-full py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer group"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono-num text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'text-[#0066CC] dark:text-[#2997FF]'
                              : 'text-[#6E6E73] dark:text-[#A1A1A6]'
                          }`}
                        >
                          {step.number}
                        </span>
                        <div className="flex-1">
                          <p
                            className={`font-display text-lg font-bold tracking-[-0.015em] transition-colors ${
                              isSelected
                                ? 'text-[#111214] dark:text-[#F5F5F7]'
                                : 'text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#111214] dark:group-hover:text-[#F5F5F7]'
                            }`}
                          >
                            {step.title}
                          </p>
                          {isSelected && (
                            <p className="mt-2 text-sm leading-relaxed text-[#6E6E73] dark:text-[#A1A1A6]">
                              {step.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] dark:bg-[#0E1014]">
                <div className="overflow-hidden">
                  <div className="scale-[1.06]" data-parallax-y="14">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStep.number}
                        initial={{ opacity: 0.4, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.4 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <EditorialPhoto src={activeStep.image} alt={activeStep.imageAlt} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5 border-t border-black/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Check className="h-4 w-4 shrink-0 text-[#0066CC] dark:text-[#2997FF]" />
                    <p className="truncate text-sm font-medium text-[#111214] dark:text-[#F5F5F7]">
                      {activeStep.caption}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs text-[#6E6E73] dark:text-[#A1A1A6] shrink-0">
                    Step {activeStep.number} / 03
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 04 — Transparent Correction Audit Trail (Visual Left, Text Right) */}
          <div
            data-story-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
          >
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] dark:bg-[#0E1014] p-4 sm:p-10">
                <div className="rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#14171E] p-5 sm:p-8 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.12)] dark:shadow-none border border-black/[0.05] dark:border-white/[0.06]">
                  <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                      <FileEdit className="h-4 w-4 text-[#0066CC] dark:text-[#2997FF]" />
                      <span>Entry Correction Log</span>
                    </div>
                    <span className="font-mono-num text-xs text-[#6E6E73] dark:text-[#86868B]">
                      11:30 AM · Ravi Verma
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#0E1014] p-5">
                      <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">Original Entry</p>
                      <p className="mt-2 font-mono-num text-3xl font-semibold text-[#6E6E73] dark:text-[#86868B] line-through">
                        ₹550
                      </p>
                      <p className="mt-2 text-xs text-[#6E6E73] dark:text-[#86868B]">
                        Recorded at 11:24 AM · Voice
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#0066CC]/[0.06] dark:bg-[#2997FF]/[0.12] p-5">
                      <p className="text-xs font-medium text-[#0066CC] dark:text-[#2997FF]">
                        Corrected Amount
                      </p>
                      <p className="mt-2 font-mono-num text-3xl font-bold text-[#111214] dark:text-[#F5F5F7]">
                        ₹500
                      </p>
                      <p className="mt-2 text-xs text-[#111214]/75 dark:text-[#F5F5F7]/75">
                        Verified with customer at counter
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <p className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                04 · Audit Accountability
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
                Edit mistakes cleanly. Never lose trust.
              </h3>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#6E6E73] dark:text-[#86868B]">
                When a figure needs adjusting, Simpbook updates the customer balance immediately
                while keeping a timestamped correction note — so disputes stay effortless to resolve.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
