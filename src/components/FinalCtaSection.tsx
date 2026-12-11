import { ChevronRight, Smartphone } from 'lucide-react';

interface FinalCtaSectionProps {
  onOpenContact: () => void;
}

export function FinalCtaSection({ onOpenContact }: FinalCtaSectionProps) {
  return (
    <section
      id="coming-soon"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-black py-24 sm:py-32 lg:py-40 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[780px] px-5 sm:px-6 lg:px-8 text-center" data-story-reveal>
        <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
          Simpbook for Android · Coming Soon
        </p>

        <h2 className="mt-4 font-display text-[clamp(2.4rem,5.4vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#111214] dark:text-[#F5F5F7]">
          Less bookkeeping.
          <br />
          More business.
        </h2>

        <p className="mx-auto mt-6 max-w-[48ch] text-[17px] sm:text-[19px] leading-[1.52] text-[#6E6E73] dark:text-[#86868B]">
          Simpbook is being prepared for its direct Version 1 release on Android. Explore the
          interactive sample preview on this page while we finalize the app.
        </p>

        {/* Minimalist Coming Soon Card (preserves existing CTA container geometry & surface) */}
        <div className="mx-auto mt-12 max-w-[540px] rounded-[28px] bg-[#F5F5F7] dark:bg-[#0E1014] p-7 sm:p-9 text-center border border-black/[0.05] dark:border-white/[0.07]">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-[#191C24] text-[#0066CC] dark:text-[#2997FF] shadow-xs">
            <Smartphone className="h-5 w-5" />
          </div>

          <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]">
            Android Version 1 — Coming Soon
          </h3>

          <p className="mx-auto mt-2.5 max-w-[42ch] text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
            We are launching directly with Version 1 once the Android app is ready. No signup
            or download is live yet — all demonstrations on this website run with sample data.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#showcase"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-7 text-sm font-medium text-white dark:text-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
            >
              Explore Interactive Preview
            </a>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onOpenContact}
            className="group inline-flex items-center gap-1 text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:opacity-80 transition-opacity cursor-pointer"
          >
            <span>Have a question? Contact Simpbook</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
