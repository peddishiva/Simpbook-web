import { lazy, Suspense, useState } from 'react';
import { UserPlus, Mic, CheckCircle2, BookOpen } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/simpbookData';

const LazyHowItWorks3D = lazy(() =>
  import('./three/HowItWorks3D').then((m) => ({ default: m.HowItWorks3D }))
);

interface HowItWorksSectionProps {
  isDark: boolean;
}

interface StepItem {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  previewTitle: string;
  previewLine1: string;
  previewLine2: string;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Add your customers.',
    description:
      'Create a digital khata for each customer in seconds with their name, shop or locality, and opening balance.',
    image: GENERATED_IMAGES.ledgerStillLife,
    imageAlt: 'Android smartphone beside a traditional stitched paper accounting ledger',
    previewTitle: 'New Customer Khata',
    previewLine1: 'Name: Meena Provisions',
    previewLine2: 'Opening balance: ₹0 · Saved',
  },
  {
    number: '02',
    title: 'Record transactions.',
    description:
      'Use your voice in English, Telugu, or Hindi—or tap the keypad to enter credit and payment transactions.',
    image: GENERATED_IMAGES.merchantCounter,
    imageAlt: 'Local shopkeeper at counter holding smartphone beside paper ledger',
    previewTitle: 'Voice & Tap Entry',
    previewLine1: '“Meena khata mein 450 udhaar”',
    previewLine2: 'Added ₹450 Udhaar · 10:42 AM',
  },
  {
    number: '03',
    title: 'Stay in control.',
    description:
      'See accurate customer balances, complete transaction history, and outstanding payments whenever you check.',
    image: GENERATED_IMAGES.marketShop,
    imageAlt: 'Hardware merchant reviewing customer accounts on mobile phone',
    previewTitle: 'Account Balance Updated',
    previewLine1: 'Total due: ₹1,850 across 4 entries',
    previewLine2: 'History & edits preserved',
  },
];

function EditorialStepImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-52 w-full flex-col items-center justify-center rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-gradient-to-br from-[#F3F1EA] to-[#E8F3EC] dark:from-[#161915] dark:to-[#18261D] p-6 text-center">
        <BookOpen className="h-8 w-8 text-[#146C43] dark:text-[#4ADE80]" />
        <p className="mt-2 text-xs font-medium text-[#4B5048] dark:text-[#B8BCB3]">{alt}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#F3F1EA] dark:bg-[#141713]">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function HowItWorksSection({ isDark }: HowItWorksSectionProps) {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="how-it-works"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#F3F1EA]/55 dark:bg-[#161915] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80]">
              How Simpbook Works
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
              From paper notebook to voice-powered ledger in three simple steps.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Workflow step selector"
            className="inline-flex self-start rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-1"
          >
            {STEPS.map((step, idx) => (
              <button
                key={step.number}
                type="button"
                role="tab"
                aria-selected={activeStep === idx}
                onClick={() => setActiveStep(idx)}
                className={`rounded-lg px-3 py-1.5 font-mono-num text-xs font-semibold transition-colors cursor-pointer ${
                  activeStep === idx
                    ? 'bg-[#146C43] dark:bg-[#198754] text-white'
                    : 'text-[#4B5048] dark:text-[#B8BCB3] hover:text-[#181A17] dark:hover:text-[#F2F1EB]'
                }`}
              >
                Step {step.number}
              </button>
            ))}
          </div>
        </div>

        {/* Connected 3D Workflow Stage */}
        <div className="mt-8 rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white/80 dark:bg-[#1C201B]/80 p-4 sm:p-6">
          <Suspense fallback={<div className="h-[290px] sm:h-[340px]" />}>
            <LazyHowItWorks3D activeStep={activeStep} isDark={isDark} />
          </Suspense>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {STEPS.map((step, idx) => {
            const isSelected = activeStep === idx;
            return (
              <article
                key={step.number}
                onClick={() => setActiveStep(idx)}
                onMouseEnter={() => setActiveStep(idx)}
                className={`group flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#146C43] dark:border-[#4ADE80] bg-white dark:bg-[#1C201B] shadow-[0_12px_30px_-14px_rgba(20,108,67,0.22)] dark:shadow-none'
                    : 'border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B]'
                }`}
              >
                <div>
                  <EditorialStepImage src={step.image} alt={step.imageAlt} />

                  <div className="mt-6 flex items-baseline gap-3">
                    <span className="font-mono-num text-sm font-semibold text-[#146C43] dark:text-[#4ADE80]">
                      {step.number}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#181A17] dark:text-[#F2F1EB]">
                      {step.title}
                    </h3>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
                    {step.description}
                  </p>
                </div>

                {/* Compact Mobile UI Preview Card */}
                <div className="mt-6 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#141713] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                      {step.previewTitle}
                    </span>
                    {idx === 0 && (
                      <UserPlus className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                    )}
                    {idx === 1 && <Mic className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />}
                    {idx === 2 && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[#181A17] dark:text-[#F2F1EB]">
                    {step.previewLine1}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                    {step.previewLine2}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
