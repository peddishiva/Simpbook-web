import { ThemeSwitch } from './ThemeSwitch';

export type ModalKind = 'early-access' | 'privacy' | 'terms' | 'contact' | null;

interface FooterProps {
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
  onOpenModal: (kind: Exclude<ModalKind, null>) => void;
}

export function Footer({ isDark, onSetTheme, onOpenModal }: FooterProps) {
  return (
    <footer className="bg-[#FAF9F5] dark:bg-[#111310] py-12 sm:py-16 transition-colors duration-200">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#E5E2D9] dark:border-[#2A2F28] pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#"
              className="font-display text-xl font-bold tracking-tight text-[#181A17] dark:text-[#F2F1EB]"
            >
              Simpbook
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
              Your business. Your books. Simply managed. Voice-powered digital bookkeeping
              and customer khata built for small businesses and local merchants.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                Product
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                <li>
                  <a
                    href="#features"
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#showcase"
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors"
                  >
                    Product Showcase
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                Legal &amp; Support
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('privacy')}
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('terms')}
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors cursor-pointer"
                  >
                    Terms
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('contact')}
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                Connect
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('early-access')}
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors cursor-pointer"
                  >
                    Early Access
                  </button>
                </li>
                <li>
                  <a
                    href="mailto:hello@simpbook.in"
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors"
                  >
                    hello@simpbook.in
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('contact')}
                    className="hover:text-[#181A17] dark:hover:text-[#F2F1EB] transition-colors cursor-pointer"
                  >
                    Merchant Community
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#6E736A] dark:text-[#8B9186] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Simpbook. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>English · తెలుగు · हिन्दी</span>
            <ThemeSwitch isDark={isDark} onSetTheme={onSetTheme} variant="labeled" />
          </div>
        </div>
      </div>
    </footer>
  );
}
