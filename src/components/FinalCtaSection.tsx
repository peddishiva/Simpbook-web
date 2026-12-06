import { lazy, Suspense, useState, type FormEvent } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

const LazyFinalPhone3D = lazy(() =>
  import('./three/FinalPhone3D').then((m) => ({ default: m.FinalPhone3D }))
);

interface FinalCtaSectionProps {
  isDark: boolean;
  onOpenEarlyAccess: () => void;
}

export function FinalCtaSection({ isDark, onOpenEarlyAccess }: FinalCtaSectionProps) {
  const [contact, setContact] = useState('');
  const [preferredLang, setPreferredLang] = useState('English');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = contact.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[+]?[0-9\s-]{8,15}$/;

    if (!emailPattern.test(trimmed) && !phonePattern.test(trimmed)) {
      setError('Enter a valid email address or 10-digit mobile number.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="early-access"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#F3F1EA] dark:bg-[#161915] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#D8D4C8] dark:border-[#2A2F28] bg-[#181A17] dark:bg-[#1C201B] p-8 text-white sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#86EFAC]">
                Android Early Access · Interactive Web Preview Live
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-bold leading-[1.08] tracking-tight text-white">
                Less bookkeeping. More business.
              </h2>
              <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-white/80">
                Give your business a simpler way to manage every rupee. Request Early Access
                for the Android app or open the interactive signup sheet.
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onOpenEarlyAccess}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#146C43] dark:bg-[#198754] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#198754] dark:hover:bg-[#1FA063] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86EFAC] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Get Started with Simpbook
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 3D Closing Smartphone + Floating Ledger Composition */}
            <div className="lg:col-span-4">
              <Suspense fallback={<div className="h-[310px] sm:h-[340px]" />}>
                <LazyFinalPhone3D isDark={isDark} />
              </Suspense>
            </div>

            {/* Inline Quick Early-Access Form */}
            <div className="lg:col-span-4 rounded-2xl border border-white/15 dark:border-[#2A2F28] bg-[#222520] dark:bg-[#141713] p-6 sm:p-7">
              {submitted ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-[#86EFAC]" />
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    You’re on the Simpbook Early Access list
                  </h3>
                  <p className="mt-2 text-sm text-white/75">
                    We recorded <span className="font-medium text-white">{contact}</span> with{' '}
                    <span className="font-medium text-white">{preferredLang}</span> as your
                    preferred language. We’ll notify you when your Android test build is ready.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setContact('');
                    }}
                    className="mt-5 rounded-lg border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                  >
                    Register another shop
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Request Android Beta Invite
                    </h3>
                    <p className="mt-1 text-xs text-white/70">
                      Android APK &amp; Play Store Early Access are rolling out in batches.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="early-access-contact"
                      className="block text-xs font-medium text-white/85"
                    >
                      Mobile number or email
                    </label>
                    <input
                      id="early-access-contact"
                      type="text"
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="+91 98490 00000 or shop@example.com"
                      className="mt-1.5 w-full rounded-xl border border-white/20 dark:border-[#343A31] bg-[#181A17] dark:bg-[#111310] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#86EFAC] focus:outline-none"
                    />
                    {error && <p className="mt-1.5 text-xs text-[#FCA5A5]">{error}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="early-access-language"
                      className="block text-xs font-medium text-white/85"
                    >
                      Preferred shop language
                    </label>
                    <select
                      id="early-access-language"
                      value={preferredLang}
                      onChange={(e) => setPreferredLang(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/20 dark:border-[#343A31] bg-[#181A17] dark:bg-[#111310] px-3.5 py-2.5 text-sm text-white focus:border-[#86EFAC] focus:outline-none"
                    >
                      <option value="English">English</option>
                      <option value="తెలుగు (Telugu)">తెలుగు (Telugu)</option>
                      <option value="हिन्दी (Hindi)">हिन्दी (Hindi)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-[#181A17] transition-colors hover:bg-[#FAF9F5] cursor-pointer"
                  >
                    Join Early Access Waitlist
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
