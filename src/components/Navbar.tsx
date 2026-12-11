import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeSwitch } from './ThemeSwitch';

interface NavbarProps {
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
}

const NAV_LINKS = [
  { label: 'Showcase', href: '#showcase', id: 'showcase' },
  { label: 'Features', href: '#features', id: 'features' },
  { label: 'Voice', href: '#voice', id: 'voice' },
  { label: 'Languages', href: '#languages', id: 'languages' },
  { label: 'Offline', href: '#security', id: 'security' },
];

export function Navbar({ isDark, onSetTheme }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      let current = '';
      const marker = window.scrollY + 140;
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= marker) {
            current = link.id;
          }
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.08] bg-white/80 dark:bg-black/80 backdrop-blur-2xl backdrop-saturate-[180%] transition-colors duration-200">
      <div className="mx-auto flex h-[52px] max-w-[1160px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        {/* Left: Clean Brand Wordmark */}
        <a
          href="#"
          className="inline-flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
        >
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#111214] dark:bg-[#F5F5F7]"
          >
            <span className="h-2.5 w-2 rounded-[1.5px] border border-white/90 dark:border-black/90" />
          </span>
          <span>Simpbook</span>
        </a>

        {/* Center: Clean single-line navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-9 text-[12.5px] font-normal tracking-[-0.01em]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] ${
                  isActive
                    ? 'font-medium text-[#111214] dark:text-[#F5F5F7]'
                    : 'text-[#6E6E73] dark:text-[#86868B] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Switch + Minimal Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <ThemeSwitch isDark={isDark} onSetTheme={onSetTheme} variant="compact" />

          <a
            href="#coming-soon"
            className="hidden sm:inline-flex h-8 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-4 text-[12px] font-medium tracking-[-0.01em] text-white dark:text-black whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
          >
            Coming Soon
          </a>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full text-[#111214] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#0066CC] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer with generous touch targets */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-white/95 dark:bg-black/95 backdrop-blur-2xl px-6 py-6">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={activeSection === link.id ? 'location' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-3.5 text-[17px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] ${
                  activeSection === link.id
                    ? 'text-[#0066CC] dark:text-[#2997FF]'
                    : 'text-[#111214] dark:text-[#F5F5F7]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a
            href="#coming-soon"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-5 flex w-full items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-5 py-3 text-[15px] font-medium text-white dark:text-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
          >
            Android V1 · Coming Soon
          </a>
        </div>
      )}
    </header>
  );
}
