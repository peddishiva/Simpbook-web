import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeSwitch } from './ThemeSwitch';

interface NavbarProps {
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
  onOpenEarlyAccess: () => void;
}

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Showcase', href: '#showcase' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar({ isDark, onSetTheme, onOpenEarlyAccess }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FAF9F5]/80 dark:bg-[#111310]/80 backdrop-blur-xl backdrop-saturate-[180%] transition-colors duration-200">
      <div className="mx-auto flex h-12 sm:h-[52px] max-w-[1120px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Left: Minimal Apple-inspired Brand Mark & Wordmark */}
        <a
          href="#"
          className="inline-flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em] text-[#181A17] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80]"
        >
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[#146C43] dark:bg-[#198754]"
          >
            <span className="h-2.5 w-2 rounded-[2px] border border-white/90" />
          </span>
          <span>Simpbook</span>
        </a>

        {/* Center: Clean, uncrowded Apple-style nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 lg:gap-10 text-[12.5px] font-normal tracking-[-0.01em] text-[#181A17]/72 dark:text-[#F5F5F7]/72"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#181A17] dark:hover:text-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Theme Switch + Sleek Capsule CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <ThemeSwitch isDark={isDark} onSetTheme={onSetTheme} variant="compact" />

          <button
            type="button"
            onClick={onOpenEarlyAccess}
            className="hidden sm:inline-flex h-7 items-center justify-center rounded-full bg-[#146C43] px-3.5 text-[12px] font-medium tracking-[-0.01em] text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#0F5132] dark:bg-[#198754] dark:hover:bg-[#1FA063] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80] cursor-pointer"
          >
            Get Early Access
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-full text-[#181A17] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#146C43] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FAF9F5]/95 dark:bg-[#111310]/95 backdrop-blur-xl px-5 py-5">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-[#181A17] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEarlyAccess();
              }}
              className="mt-3 w-full rounded-full bg-[#146C43] dark:bg-[#198754] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F5132] dark:hover:bg-[#1FA063] cursor-pointer"
            >
              Get Early Access
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
