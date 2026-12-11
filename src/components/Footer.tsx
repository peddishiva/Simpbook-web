import { ThemeSwitch } from './ThemeSwitch';

export type ModalKind = 'privacy' | 'terms' | 'contact' | null;

interface FooterProps {
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
  onOpenModal: (kind: Exclude<ModalKind, null>) => void;
}

export function Footer({ isDark, onSetTheme, onOpenModal }: FooterProps) {
  return (
    <footer className="border-t border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#0E1014] py-14 sm:py-16 transition-colors duration-200">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-black/[0.08] dark:border-white/[0.1] pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#"
              className="font-display text-lg font-semibold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]"
            >
              Simpbook
            </a>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
              Your business. Your books. Simply managed. Voice-powered digital bookkeeping
              and customer khata built for small businesses and local merchants.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                Product
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73] dark:text-[#86868B]">
                <li>
                  <a
                    href="#showcase"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Showcase
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#voice"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Voice Assistant
                  </a>
                </li>
                <li>
                  <a
                    href="#languages"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Languages
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                Legal &amp; Support
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73] dark:text-[#86868B]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('privacy')}
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('terms')}
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    Terms of Use
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('contact')}
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                Connect
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#6E6E73] dark:text-[#86868B]">
                <li>
                  <a
                    href="#coming-soon"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Android V1 · Coming Soon
                  </a>
                </li>
                <li>
                  <a
                    href="#showcase"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    Interactive Preview
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@simpbook.in"
                    className="hover:text-[#111214] dark:hover:text-[#F5F5F7] transition-colors"
                  >
                    hello@simpbook.in
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#6E6E73] dark:text-[#86868B] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Simpbook. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span>English · తెలుగు · हिन्दी</span>
            <ThemeSwitch isDark={isDark} onSetTheme={onSetTheme} variant="labeled" />
          </div>
        </div>
      </div>
    </footer>
  );
}
